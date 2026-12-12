'use strict';

import {
  getToken,
  guardarTokens,
  limpiarTokens,
  apiRequest,
  apiFetch,
  renovarSesion,
} from './api.js';
import {
  $,
  toast,
  abrirModal,
  cerrarModal,
  badgeRol,
  iniciales,
  filaMensaje,
  poblarSelect,
  paginarLista,
  renderPaginacion,
} from './ui.js';
import {
  renderNotas,
  renderCursos,
  renderDetalleCurso,
  renderUsuarios,
  renderMatriculas,
  renderAuditoria,
} from './views.js';
import { renderReportesGenerales, renderMiPerfil, abrirFichaPersona } from './reports.js';

const POR_PAGINA = 6;

let desafioMfa = null;

const state = {
  perfilData: null,
  materias: [],
  notas: [],
  matriculas: [],
  usuarios: [],
  auditoria: [],
  rolFiltro: '',
  cursoActivoId: null,
  paginas: { cursos: 1, notas: 1, usuarios: 1, matriculas: 1, auditoria: 1 },
};

const TITULOS = {
  resumen: 'Reportes',
  cursos: 'Por curso',
  notas: 'Calificaciones',
  usuarios: 'Personas',
  matriculas: 'Matrículas',
  perfil: 'Mi perfil',
  auditoria: 'Auditoría',
};

function mostrarErrorLogin(msg) {
  const box = $('login-error');
  box.textContent = msg || '';
  box.classList.toggle('hidden', !msg);
}

function mostrarLogin() {
  $('app-view').classList.add('hidden');
  $('login-view').classList.remove('hidden');
  $('sidebar').classList.remove('open');
}

window.addEventListener('sga:sesion-expirada', () => {
  limpiarTokens();
  desafioMfa = null;
  restaurarFormularioLogin();
  $('login-contrasena').value = '';
  mostrarLogin();
  mostrarErrorLogin('La sesión expiró. Inicie sesión de nuevo.');
});

function restaurarFormularioLogin() {
  $('login-totp').classList.add('hidden');
  const qr = $('login-totp-qr');
  qr.removeAttribute('src');
  qr.classList.add('hidden');
  $('login-totp-codigo').value = '';
  $('login-form').classList.remove('hidden');
  const quickBar = document.querySelector('.quick-bar');
  if (quickBar) quickBar.classList.remove('hidden');
}

function prepararSegundoFactor(data, modo) {
  desafioMfa = data.desafioToken;
  mostrarErrorLogin('');
  $('login-form').classList.add('hidden');
  const quickBar = document.querySelector('.quick-bar');
  if (quickBar) quickBar.classList.add('hidden');

  const qr = $('login-totp-qr');
  if (modo === 'enrolar' && data.qrDataUrl) {
    qr.src = data.qrDataUrl;
    qr.classList.remove('hidden');
    $('login-totp-mensaje').textContent =
      'Escanee el código QR con su aplicación TOTP y escriba el código de 6 dígitos.';
  } else {
    qr.removeAttribute('src');
    qr.classList.add('hidden');
    $('login-totp-mensaje').textContent =
      'Ingrese el código de 6 dígitos de su aplicación TOTP.';
  }

  $('login-totp').classList.remove('hidden');
  $('login-totp-codigo').value = '';
  $('login-totp-codigo').focus();
}

function cancelarSegundoFactor() {
  desafioMfa = null;
  restaurarFormularioLogin();
  $('login-contrasena').value = '';
  mostrarErrorLogin('');
  $('login-correo').focus();
}

function desafioExpirado(token) {
  try {
    const parte = String(token).split('.')[1];
    const base64 = parte.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4)));
    return !payload.exp || payload.exp * 1000 <= Date.now();
  } catch (_err) {
    return true;
  }
}

function volverALoginPorDesafioVencido() {
  desafioMfa = null;
  restaurarFormularioLogin();
  $('login-contrasena').value = '';
  mostrarErrorLogin('La verificación expiró. Inicie sesión de nuevo.');
  $('login-correo').focus();
}

async function verificarSegundoFactor() {
  if (!desafioMfa) {
    volverALoginPorDesafioVencido();
    return;
  }

  if (desafioExpirado(desafioMfa)) {
    volverALoginPorDesafioVencido();
    return;
  }

  const codigo = $('login-totp-codigo').value.trim();
  if (!/^\d{6}$/.test(codigo)) {
    mostrarErrorLogin('Ingrese un código de 6 dígitos');
    $('login-totp-codigo').focus();
    return;
  }

  const res = await apiRequest('/api/auth/totp/verificar', {
    method: 'POST',
    body: JSON.stringify({ desafioToken: desafioMfa, codigo }),
  });

  if (!res.ok) {
    if (res.status === 401) {
      if (desafioExpirado(desafioMfa)) {
        volverALoginPorDesafioVencido();
        return;
      }
      mostrarErrorLogin('Código inválido. Intente de nuevo.');
      $('login-totp-codigo').value = '';
      $('login-totp-codigo').focus();
      return;
    }
    mostrarErrorLogin('No fue posible verificar el código. Intente de nuevo.');
    return;
  }

  guardarTokens(res.data.accessToken, res.data.refreshToken);
  desafioMfa = null;
  restaurarFormularioLogin();
  $('login-contrasena').value = '';
  mostrarErrorLogin('');
  toast(`Sesión iniciada (${res.data.usuario.rol})`);
  await iniciarPanel();
}

function sincronizarFiltrosNotas() {
  const esAdmin = state.perfilData?.usuario?.rol === 'administrador';
  // Los filtros por persona exponen el catalogo de usuarios: solo admin.
  $('filtro-nota-estudiante').classList.toggle('hidden', !esAdmin);
  $('filtro-nota-docente').classList.toggle('hidden', !esAdmin);

  const prevCurso = $('filtro-nota-curso').value;
  const prevEst = $('filtro-nota-estudiante').value;
  const prevDoc = $('filtro-nota-docente').value;

  poblarSelect($('filtro-nota-curso'), state.materias, {
    placeholder: 'Todos los cursos',
    getValue: (m) => m.id,
    getLabel: (m) => `${m.codigo} · ${m.nombre}`,
    valorActual: prevCurso,
  });

  const estudiantes = state.usuarios.filter((u) => u.rol === 'estudiante');
  const docentes = state.usuarios.filter((u) => u.rol === 'docente');

  poblarSelect($('filtro-nota-estudiante'), estudiantes, {
    placeholder: 'Todos los estudiantes',
    getValue: (u) => u.id,
    getLabel: (u) => u.nombre_completo,
    valorActual: prevEst,
  });

  poblarSelect($('filtro-nota-docente'), docentes, {
    placeholder: 'Todos los docentes',
    getValue: (u) => u.id,
    getLabel: (u) => u.nombre_completo,
    valorActual: prevDoc,
  });
}

function cambiarVista(vista) {
  $('page-title').textContent = TITULOS[vista] || 'Reportes';
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === vista);
  });
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('hidden', sec.id !== `view-${vista}`);
  });
  $('sidebar').classList.remove('open');
  window.scrollTo({ top: 0 });

  if (vista === 'resumen') refrescarReportes();
  if (vista === 'cursos') cargarCursos();
  if (vista === 'notas') cargarNotas();
  if (vista === 'usuarios') cargarUsuarios();
  if (vista === 'matriculas') cargarMatriculas();
  if (vista === 'perfil') renderMiPerfil(state);
  if (vista === 'auditoria') cargarAuditoria();
}

async function cargarPerfil() {
  const data = await apiFetch('/api/auth/perfil');
  state.perfilData = data;
  const u = data.usuario;

  $('user-avatar').textContent = iniciales(u.nombre_completo);
  $('user-name').textContent = u.nombre_completo;
  $('user-email').textContent = u.correo;

  const badge = $('user-role-badge');
  badge.className = badgeRol(u.rol).className;
  badge.textContent = u.rol;
}

/**
 * CTL-T1-C06: la UI no es la barrera de seguridad, pero oculta la navegación
 * y las acciones que el servidor va a denegar (403). El rol sale del perfil
 * validado por el backend, no de un valor del cliente.
 */
function aplicarPermisosUi(rol) {
  const soloAdmin = new Set(['usuarios', 'auditoria']);
  document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
    const permitido = rol === 'administrador' || !soloAdmin.has(btn.dataset.view);
    btn.classList.toggle('hidden', !permitido);
  });

  const puedeEditarNotas = rol === 'administrador' || rol === 'docente';
  $('btn-nueva-nota').classList.toggle('hidden', !puedeEditarNotas);
  $('btn-nueva-matricula').classList.toggle('hidden', rol !== 'administrador');
}

async function cargarCatalogosBase() {
  const esAdmin = state.perfilData?.usuario?.rol === 'administrador';
  const peticiones = [
    apiFetch('/api/materias'),
    apiFetch('/api/notas'),
    apiFetch('/api/matriculas'),
  ];
  // CTL-T1-C06: un no administrador no debe pedir /api/usuarios; el servidor
  // devuelve 403 y la vista no necesita el catalogo de personas.
  if (esAdmin) peticiones.push(apiFetch('/api/usuarios'));

  const [matRes, notasRes, mtrRes, usrRes] = await Promise.allSettled(peticiones);
  if (matRes.status === 'fulfilled') state.materias = matRes.value.materias || [];
  if (notasRes.status === 'fulfilled') state.notas = notasRes.value.notas || [];
  if (mtrRes.status === 'fulfilled') state.matriculas = mtrRes.value.matriculas || [];
  state.usuarios = usrRes?.status === 'fulfilled' ? usrRes.value.usuarios || [] : [];
  sincronizarFiltrosNotas();
}

async function refrescarReportes() {
  await cargarCatalogosBase();
  renderReportesGenerales({
    materias: state.materias,
    notas: state.notas,
    usuarios: state.usuarios,
    onAbrirCurso: (m) => {
      state.cursoActivoId = m.id;
      cambiarVista('cursos');
    },
  });
}

function callbacksNota() {
  const rol = state.perfilData?.usuario?.rol;
  const soloLectura = rol === 'estudiante';
  return {
    onGuardarInline: guardarNotaInline,
    onEditarModal: abrirModalEditarNota,
    // CTL-T1-C06: borrar notas es solo de administrador; la UI no ofrece
    // una accion que el servidor va a denegar.
    onEliminar: rol === 'administrador' ? eliminarNota : null,
    soloLectura,
  };
}

async function guardarNotaInline(nota, payload) {
  try {
    await apiFetch(`/api/notas/${encodeURIComponent(nota.id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    toast(`Nota #${nota.id} guardada`);
    await cargarCatalogosBase();
    aplicarFiltroNotas();
    if (state.cursoActivoId) {
      const m = state.materias.find((x) => Number(x.id) === Number(state.cursoActivoId));
      if (m) await seleccionarCurso(m);
    }
  } catch (err) {
    toast(`HTTP ${err.status || '?'} · ${err.message}`, 'err');
  }
}

function abrirModalEditarNota(nota) {
  $('modal-nota-title').textContent = `Nota #${nota.id}`;
  $('nota-mode').value = 'edit';
  $('nota-id').value = String(nota.id);
  $('nota-matricula-wrap').classList.add('hidden');
  $('nota-matricula-id').required = false;
  $('nota-contexto').textContent = `${nota.materia_codigo || ''} · ${nota.estudiante}`;
  $('nota-p1').value = nota.parcial_1;
  $('nota-p2').value = nota.parcial_2;
  $('nota-obs').value = nota.observacion || '';
  abrirModal('modal-nota');
}

function abrirModalNuevaNota() {
  const usadas = new Set(state.notas.map((n) => Number(n.matricula_id)));
  const libres = state.matriculas.filter((m) => !usadas.has(Number(m.id)));
  poblarSelect($('nota-matricula-id'), libres, {
    placeholder: libres.length ? 'Selecciona una matrícula...' : 'Crea una matrícula primero',
    getValue: (m) => m.id,
    getLabel: (m) => `#${m.id} · ${m.estudiante} (${m.materia_codigo})`,
  });

  $('modal-nota-title').textContent = 'Nueva nota';
  $('nota-mode').value = 'create';
  $('nota-id').value = '';
  $('nota-matricula-wrap').classList.remove('hidden');
  $('nota-matricula-id').required = true;
  $('nota-contexto').textContent = '';
  $('nota-p1').value = '8.00';
  $('nota-p2').value = '8.50';
  $('nota-obs').value = '';
  abrirModal('modal-nota');
}

function aplicarFiltroNotas(resetPagina = false) {
  if (resetPagina) state.paginas.notas = 1;
  const q = ($('filtro-notas').value || '').trim().toLowerCase();
  const cursoId = $('filtro-nota-curso').value;
  const estId = $('filtro-nota-estudiante').value;
  const docId = $('filtro-nota-docente').value;

  const filtradas = state.notas.filter((n) => {
    if (cursoId && String(n.materia_id) !== cursoId) return false;
    if (estId && String(n.estudiante_id) !== estId) return false;
    if (docId && String(n.docente_id) !== docId) return false;
    if (q) {
      const texto = `${n.id} ${n.materia_codigo} ${n.materia_nombre} ${n.estudiante} ${n.docente} ${n.observacion}`.toLowerCase();
      if (!texto.includes(q)) return false;
    }
    return true;
  });

  const pag = paginarLista(filtradas, state.paginas.notas, POR_PAGINA);
  state.paginas.notas = pag.pagina;
  renderNotas(pag.items, callbacksNota());
  renderPaginacion($('notas-paginacion'), {
    ...pag,
    onCambiar: (nueva) => {
      state.paginas.notas = nueva;
      aplicarFiltroNotas();
    },
  });
}

async function cargarNotas() {
  try {
    await cargarCatalogosBase();
    aplicarFiltroNotas();
  } catch (err) {
    filaMensaje($('notas-tbody'), 9, `HTTP ${err.status || '?'} · ${err.message}`);
  }
}

async function eliminarNota(id) {
  try {
    await apiFetch(`/api/notas/${encodeURIComponent(id)}`, { method: 'DELETE' });
    toast(`Nota #${id} eliminada`);
    await cargarNotas();
  } catch (err) {
    toast(`HTTP ${err.status || '?'} · ${err.message}`, 'err');
  }
}

function pintarCursosPaginados() {
  const pag = paginarLista(state.materias, state.paginas.cursos, POR_PAGINA);
  state.paginas.cursos = pag.pagina;
  renderCursos(pag.items, state.cursoActivoId, seleccionarCurso);
  renderPaginacion($('cursos-paginacion'), {
    ...pag,
    onCambiar: (nueva) => {
      state.paginas.cursos = nueva;
      pintarCursosPaginados();
    },
  });
}

async function seleccionarCurso(materia) {
  state.cursoActivoId = materia.id;
  pintarCursosPaginados();
  try {
    const data = await apiFetch(`/api/materias/${encodeURIComponent(materia.id)}`);
    renderDetalleCurso(data.materia, data.notas || [], callbacksNota());
  } catch (err) {
    toast(`HTTP ${err.status || '?'} · ${err.message}`, 'err');
  }
}

async function cargarCursos() {
  await cargarCatalogosBase();
  if (!state.cursoActivoId && state.materias.length) {
    state.cursoActivoId = state.materias[0].id;
  }
  const idx = state.materias.findIndex((m) => Number(m.id) === Number(state.cursoActivoId));
  if (idx >= 0) {
    state.paginas.cursos = Math.floor(idx / POR_PAGINA) + 1;
  }
  pintarCursosPaginados();
  const activo = state.materias.find((m) => Number(m.id) === Number(state.cursoActivoId));
  if (activo) await seleccionarCurso(activo);
}

function aplicarFiltroUsuarios(resetPagina = false) {
  if (resetPagina) state.paginas.usuarios = 1;
  const q = ($('filtro-usuarios').value || '').trim().toLowerCase();
  const res = state.usuarios.filter((u) => {
    if (state.rolFiltro && u.rol !== state.rolFiltro) return false;
    if (q && !`${u.id} ${u.nombre_completo} ${u.correo} ${u.rol}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const pag = paginarLista(res, state.paginas.usuarios, POR_PAGINA);
  state.paginas.usuarios = pag.pagina;
  renderUsuarios(pag.items, {
    onToggleActivo: toggleEstadoUsuario,
    onVerPerfil: (u) => abrirFichaPersona({ usuario: u, notas: state.notas, materias: state.materias }),
  });
  renderPaginacion($('usuarios-paginacion'), {
    ...pag,
    onCambiar: (nueva) => {
      state.paginas.usuarios = nueva;
      aplicarFiltroUsuarios();
    },
  });
}

async function toggleEstadoUsuario(usuario, nuevoEstado, btnEl) {
  btnEl.setAttribute('aria-checked', String(nuevoEstado));
  try {
    await apiFetch(`/api/usuarios/${encodeURIComponent(usuario.id)}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ activo: nuevoEstado }),
    });
    usuario.activo = nuevoEstado;
    aplicarFiltroUsuarios();
    toast(`${usuario.nombre_completo}: ${nuevoEstado ? 'Activo' : 'Inactivo'}`);
  } catch (err) {
    btnEl.setAttribute('aria-checked', String(usuario.activo));
    toast(`HTTP ${err.status || '?'} · ${err.message}`, 'err');
  }
}

async function cargarUsuarios() {
  try {
    await cargarCatalogosBase();
    aplicarFiltroUsuarios();
  } catch (err) {
    filaMensaje($('usuarios-tbody'), 7, `HTTP ${err.status || '?'} · ${err.message}`);
  }
}

function aplicarFiltroMatriculas(resetPagina = false) {
  if (resetPagina) state.paginas.matriculas = 1;
  const q = ($('filtro-matriculas').value || '').trim().toLowerCase();
  const res = q
    ? state.matriculas.filter((m) =>
        `${m.id} ${m.estudiante} ${m.materia_codigo} ${m.materia_nombre} ${m.periodo}`
          .toLowerCase()
          .includes(q)
      )
    : state.matriculas;
  const pag = paginarLista(res, state.paginas.matriculas, POR_PAGINA);
  state.paginas.matriculas = pag.pagina;
  renderMatriculas(pag.items, {
    onEliminar: eliminarMatricula,
    puedeEliminar: state.perfilData?.usuario?.rol === 'administrador',
  });
  renderPaginacion($('matriculas-paginacion'), {
    ...pag,
    onCambiar: (nueva) => {
      state.paginas.matriculas = nueva;
      aplicarFiltroMatriculas();
    },
  });
}

async function cargarMatriculas() {
  try {
    await cargarCatalogosBase();
    aplicarFiltroMatriculas();
  } catch (err) {
    filaMensaje($('matriculas-tbody'), 6, `HTTP ${err.status || '?'} · ${err.message}`);
  }
}

function abrirModalNuevaMatricula() {
  const estudiantes = state.usuarios.filter((u) => u.rol === 'estudiante');
  poblarSelect($('mat-estudiante-id'), estudiantes, {
    getValue: (u) => u.id,
    getLabel: (u) => `#${u.id} · ${u.nombre_completo}`,
  });
  poblarSelect($('mat-materia-id'), state.materias, {
    getValue: (m) => m.id,
    getLabel: (m) => `${m.codigo} · ${m.nombre}`,
  });
  abrirModal('modal-matricula');
}

async function eliminarMatricula(id) {
  try {
    await apiFetch(`/api/matriculas/${encodeURIComponent(id)}`, { method: 'DELETE' });
    toast(`Matrícula #${id} eliminada`);
    await cargarMatriculas();
  } catch (err) {
    toast(`HTTP ${err.status || '?'} · ${err.message}`, 'err');
  }
}

function pintarAuditoriaPaginada() {
  const pag = paginarLista(state.auditoria, state.paginas.auditoria, POR_PAGINA);
  state.paginas.auditoria = pag.pagina;
  renderAuditoria(pag.items);
  renderPaginacion($('auditoria-paginacion'), {
    ...pag,
    onCambiar: (nueva) => {
      state.paginas.auditoria = nueva;
      pintarAuditoriaPaginada();
    },
  });
}

async function cargarAuditoria() {
  try {
    const data = await apiFetch('/api/auditoria');
    state.auditoria = data.eventos || [];
    state.paginas.auditoria = 1;
    pintarAuditoriaPaginada();
  } catch (err) {
    filaMensaje($('auditoria-tbody'), 7, `HTTP ${err.status || '?'} · ${err.message}`);
    $('auditoria-paginacion').classList.add('hidden');
  }
}

async function iniciarPanel() {
  try {
    await cargarPerfil();
    aplicarPermisosUi(state.perfilData.usuario.rol);
    await cargarCatalogosBase();
    $('login-view').classList.add('hidden');
    $('app-view').classList.remove('hidden');
    cambiarVista('resumen');
  } catch (_err) {
    limpiarTokens();
    mostrarLogin();
  }
}

/* ==================== EVENTOS ==================== */
document.querySelectorAll('[data-fill-email]').forEach((btn) => {
  btn.addEventListener('click', () => {
    $('login-correo').value = btn.dataset.fillEmail;
    $('login-contrasena').value = btn.dataset.fillPass;
    mostrarErrorLogin('');
  });
});

$('btn-toggle-pwd').addEventListener('click', () => {
  const input = $('login-contrasena');
  const mostrar = input.type === 'password';
  input.type = mostrar ? 'text' : 'password';
  $('ico-pwd-state').querySelector('use').setAttribute('href', mostrar ? '#ico-eye-off' : '#ico-eye');
  $('btn-toggle-pwd').setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
});

$('login-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  mostrarErrorLogin('');
  const res = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      correo: $('login-correo').value,
      contrasena: $('login-contrasena').value,
    }),
  });
  if (!res.ok) {
    let mensaje = `HTTP ${res.status} · ${res.data.error || 'Error de acceso'}`;
    if (res.status === 423) {
      const segundos = Number(res.data.reintentarEnSegundos);
      if (Number.isFinite(segundos) && segundos > 0) {
        mensaje += `. Reintenta en ${segundos} s`;
      }
    }
    mostrarErrorLogin(mensaje);
    return;
  }

  if (res.data.mfa_enrolamiento_requerido) {
    prepararSegundoFactor(res.data, 'enrolar');
    return;
  }

  if (res.data.mfa_required) {
    prepararSegundoFactor(res.data, 'verificar');
    return;
  }

  mostrarErrorLogin('Respuesta de autenticación no reconocida');
});

$('btn-login-totp').addEventListener('click', verificarSegundoFactor);
$('btn-login-totp-cancelar').addEventListener('click', cancelarSegundoFactor);
$('login-totp-codigo').addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') {
    ev.preventDefault();
    verificarSegundoFactor();
  }
});

$('btn-logout').addEventListener('click', async () => {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } catch (_err) {
    // Limpieza local garantizada
  }
  limpiarTokens();
  desafioMfa = null;
  restaurarFormularioLogin();
  $('login-contrasena').value = '';
  mostrarLogin();
  toast('Sesión cerrada');
});

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => cambiarVista(btn.dataset.view));
});

$('btn-open-perfil').addEventListener('click', () => cambiarVista('perfil'));
$('btn-collapse-sidebar').addEventListener('click', () => $('app-view').classList.toggle('sidebar-collapsed'));
$('btn-menu-mobile').addEventListener('click', () => $('sidebar').classList.toggle('open'));

$('btn-refrescar-reportes').addEventListener('click', refrescarReportes);
$('btn-recargar-cursos').addEventListener('click', cargarCursos);

$('filtro-notas').addEventListener('input', () => aplicarFiltroNotas(true));
$('filtro-nota-curso').addEventListener('change', () => aplicarFiltroNotas(true));
$('filtro-nota-estudiante').addEventListener('change', () => aplicarFiltroNotas(true));
$('filtro-nota-docente').addEventListener('change', () => aplicarFiltroNotas(true));
$('btn-recargar-notas').addEventListener('click', cargarNotas);
$('btn-nueva-nota').addEventListener('click', abrirModalNuevaNota);

document.querySelectorAll('[data-role-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.rolFiltro = btn.dataset.roleFilter;
    document.querySelectorAll('[data-role-filter]').forEach((b) => b.classList.toggle('active', b === btn));
    aplicarFiltroUsuarios(true);
  });
});

$('filtro-usuarios').addEventListener('input', () => aplicarFiltroUsuarios(true));
$('btn-recargar-usuarios').addEventListener('click', cargarUsuarios);

$('filtro-matriculas').addEventListener('input', () => aplicarFiltroMatriculas(true));
$('btn-recargar-matriculas').addEventListener('click', cargarMatriculas);
$('btn-nueva-matricula').addEventListener('click', abrirModalNuevaMatricula);
$('btn-recargar-auditoria').addEventListener('click', cargarAuditoria);

$('form-mi-perfil').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const id = state.perfilData?.usuario?.id;
  const nombre = $('mi-perfil-input-nombre').value.trim();
  if (!id || !nombre) return;
  try {
    await apiFetch(`/api/usuarios/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ nombre_completo: nombre }),
    });
    await cargarPerfil();
    renderMiPerfil(state);
    toast('Perfil actualizado');
  } catch (err) {
    toast(`HTTP ${err.status || '?'} · ${err.message}`, 'err');
  }
});

$('btn-copiar-token').addEventListener('click', async () => {
  const token = getToken();
  if (!token) return;
  try {
    await navigator.clipboard.writeText(token);
    toast('Token copiado');
  } catch (_err) {
    toast('No se pudo copiar el token', 'err');
  }
});

$('btn-probar-refresh').addEventListener('click', async () => {
  const renovado = await renovarSesion();
  if (!renovado) {
    toast('No se pudo renovar la sesión', 'err');
    return;
  }
  await cargarPerfil();
  renderMiPerfil(state);
  toast('Token renovado');
});

$('inspector-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const recurso = $('inspector-recurso').value;
  const id = $('inspector-id').value;
  const res = await apiRequest(`/api/${recurso}/${encodeURIComponent(id)}`);
  const badge = $('inspector-status');
  badge.textContent = `HTTP ${res.status}`;
  badge.className = res.ok ? 'badge badge-ok' : 'badge badge-err';
  $('inspector-output').textContent = JSON.stringify(res.data, null, 2);
});

$('form-nota').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const mode = $('nota-mode').value;
  const body = {
    parcial_1: Number($('nota-p1').value),
    parcial_2: Number($('nota-p2').value),
    observacion: $('nota-obs').value,
  };
  try {
    if (mode === 'create') {
      await apiFetch('/api/notas', {
        method: 'POST',
        body: JSON.stringify({ matricula_id: Number($('nota-matricula-id').value), ...body }),
      });
      toast('Nota creada');
    } else {
      await apiFetch(`/api/notas/${encodeURIComponent($('nota-id').value)}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      });
      toast('Nota actualizada');
    }
    cerrarModal('modal-nota');
    await cargarNotas();
  } catch (err) {
    toast(`HTTP ${err.status || '?'} · ${err.message}`, 'err');
  }
});

$('form-matricula').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  try {
    await apiFetch('/api/matriculas', {
      method: 'POST',
      body: JSON.stringify({
        estudiante_id: Number($('mat-estudiante-id').value),
        materia_id: Number($('mat-materia-id').value),
        periodo: $('mat-periodo').value,
      }),
    });
    toast('Matrícula creada');
    cerrarModal('modal-matricula');
    await cargarMatriculas();
  } catch (err) {
    toast(`HTTP ${err.status || '?'} · ${err.message}`, 'err');
  }
});

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => cerrarModal(btn.dataset.closeModal));
});

document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) cerrarModal(backdrop.id);
  });
});

if (getToken()) {
  iniciarPanel();
}
