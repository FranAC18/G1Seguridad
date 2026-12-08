'use strict';

const STORAGE_TOKEN = 'sga_access_token';
const STORAGE_REFRESH = 'sga_refresh_token';

const els = {
  alertBox: document.getElementById('alert-box'),
  loginView: document.getElementById('login-view'),
  appView: document.getElementById('app-view'),
  userBar: document.getElementById('user-bar'),
  userInfo: document.getElementById('user-info'),
  userRole: document.getElementById('user-role'),
  loginForm: document.getElementById('login-form'),
  btnLogout: document.getElementById('btn-logout'),
  btnRefrescarPerfil: document.getElementById('btn-refrescar-perfil'),
  btnRecargarNotas: document.getElementById('btn-recargar-notas'),
  buscarNotaForm: document.getElementById('buscar-nota-form'),
  editarNotaForm: document.getElementById('editar-nota-form'),
  btnEliminarNota: document.getElementById('btn-eliminar-nota'),
  notasTbody: document.getElementById('notas-tbody'),
};

function mostrarAlerta(mensaje, tipo = 'ok') {
  els.alertBox.textContent = mensaje;
  els.alertBox.className = `alert ${tipo === 'err' ? 'alert-err' : 'alert-ok'}`;
}

function ocultarAlerta() {
  els.alertBox.className = 'alert hidden';
}

function getToken() {
  return localStorage.getItem(STORAGE_TOKEN) || '';
}

async function apiFetch(ruta, opciones = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opciones.headers || {}) };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const resp = await fetch(ruta, { ...opciones, headers });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.error || `Error HTTP ${resp.status}`);
  }
  return data;
}

async function cargarPerfil() {
  const data = await apiFetch('/api/auth/perfil');
  const u = data.usuario;
  document.getElementById('perfil-nombre').textContent = u.nombre_completo;
  document.getElementById('perfil-correo').textContent = u.correo;
  document.getElementById('perfil-rol').textContent = u.rol;
  document.getElementById('perfil-sesiones').textContent = String(data.sesionesActivas);
  document.getElementById('perfil-totp').textContent = u.totp_habilitado ? 'Sí' : 'No';
  els.userInfo.textContent = `${u.nombre_completo} (${u.correo})`;
  els.userRole.textContent = u.rol;
}

async function cargarNotas() {
  const data = await apiFetch('/api/notas');
  els.notasTbody.replaceChildren();
  for (const n of data.notas) {
    const tr = document.createElement('tr');
    const valores = [
      n.id,
      `${n.materia_codigo} · ${n.materia_nombre}`,
      `${n.estudiante} (#${n.estudiante_id})`,
      n.docente,
      n.parcial_1,
      n.parcial_2,
      n.nota_final,
      n.observacion,
    ];
    for (const val of valores) {
      const td = document.createElement('td');
      td.textContent = String(val ?? '');
      tr.appendChild(td);
    }
    els.notasTbody.appendChild(tr);
  }
}

async function mostrarPanel() {
  try {
    await cargarPerfil();
    await cargarNotas();
    els.loginView.classList.add('hidden');
    els.appView.classList.remove('hidden');
    els.userBar.classList.remove('hidden');
  } catch (_err) {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_REFRESH);
    els.loginView.classList.remove('hidden');
    els.appView.classList.add('hidden');
    els.userBar.classList.add('hidden');
  }
}

els.loginForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  ocultarAlerta();
  const correo = document.getElementById('login-correo').value;
  const contrasena = document.getElementById('login-contrasena').value;
  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo, contrasena }),
    });
    localStorage.setItem(STORAGE_TOKEN, data.accessToken);
    localStorage.setItem(STORAGE_REFRESH, data.refreshToken);
    mostrarAlerta(`Sesión iniciada como ${data.usuario.correo} (${data.usuario.rol}).`);
    await mostrarPanel();
  } catch (err) {
    mostrarAlerta(err.message, 'err');
  }
});

els.btnLogout.addEventListener('click', async () => {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } catch (_err) {
    // Continua limpiando estado local
  }
  localStorage.removeItem(STORAGE_TOKEN);
  localStorage.removeItem(STORAGE_REFRESH);
  els.editarNotaForm.classList.add('hidden');
  els.loginView.classList.remove('hidden');
  els.appView.classList.add('hidden');
  els.userBar.classList.add('hidden');
  mostrarAlerta('Sesión cerrada.');
});

els.btnRefrescarPerfil.addEventListener('click', async () => {
  try {
    await cargarPerfil();
    mostrarAlerta('Perfil actualizado.');
  } catch (err) {
    mostrarAlerta(err.message, 'err');
  }
});

els.btnRecargarNotas.addEventListener('click', async () => {
  try {
    await cargarNotas();
    mostrarAlerta('Tabla de notas actualizada.');
  } catch (err) {
    mostrarAlerta(err.message, 'err');
  }
});

els.buscarNotaForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  ocultarAlerta();
  const id = document.getElementById('buscar-nota-id').value;
  try {
    const data = await apiFetch(`/api/notas/${encodeURIComponent(id)}`);
    const n = data.nota;
    document.getElementById('edit-nota-id').value = n.id;
    document.getElementById('edit-nota-label').textContent = String(n.id);
    document.getElementById('edit-nota-est').textContent = n.estudiante;
    document.getElementById('edit-p1').value = n.parcial_1;
    document.getElementById('edit-p2').value = n.parcial_2;
    document.getElementById('edit-obs').value = n.observacion;
    els.editarNotaForm.classList.remove('hidden');
  } catch (err) {
    els.editarNotaForm.classList.add('hidden');
    mostrarAlerta(err.message, 'err');
  }
});

els.editarNotaForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const id = document.getElementById('edit-nota-id').value;
  const parcial_1 = Number(document.getElementById('edit-p1').value);
  const parcial_2 = Number(document.getElementById('edit-p2').value);
  const observacion = document.getElementById('edit-obs').value;
  try {
    await apiFetch(`/api/notas/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ parcial_1, parcial_2, observacion }),
    });
    mostrarAlerta(`Nota #${id} actualizada correctamente.`);
    await cargarNotas();
  } catch (err) {
    mostrarAlerta(err.message, 'err');
  }
});

els.btnEliminarNota.addEventListener('click', async () => {
  const id = document.getElementById('edit-nota-id').value;
  try {
    await apiFetch(`/api/notas/${encodeURIComponent(id)}`, { method: 'DELETE' });
    els.editarNotaForm.classList.add('hidden');
    mostrarAlerta(`Nota #${id} eliminada.`);
    await cargarNotas();
  } catch (err) {
    mostrarAlerta(err.message, 'err');
  }
});

if (getToken()) {
  mostrarPanel();
}
