'use strict';

/**
 * Renderizado de reportes generales, Mi Perfil y ficha individual (estudiante/docente).
 */
import { $, badgeRol, badgeNota, iniciales, filaMensaje, abrirModal } from './ui.js';

function crearFilaBarra({ etiqueta, valorTexto, porcentaje, variante = '', onClick = null }) {
  const cont = onClick ? document.createElement('button') : document.createElement('div');
  if (onClick) {
    cont.type = 'button';
    cont.className = 'bar-row bar-row-btn';
    cont.addEventListener('click', onClick);
  } else {
    cont.className = 'bar-row';
  }

  const lbl = document.createElement('span');
  lbl.className = 'bar-label';
  lbl.textContent = etiqueta;

  const track = document.createElement('div');
  track.className = 'bar-track';
  const fill = document.createElement('div');
  fill.className = `bar-fill${variante ? ` bar-fill-${variante}` : ''}`;
  fill.style.width = `${Math.max(4, Math.min(100, porcentaje))}%`;
  track.appendChild(fill);

  const val = document.createElement('span');
  val.className = 'bar-val';
  val.textContent = valorTexto;

  cont.append(lbl, track, val);
  return cont;
}

export function renderReportesGenerales({ materias, notas, usuarios, onAbrirCurso }) {
  const aprobadas = notas.filter((n) => Number(n.nota_final) >= 7).length;
  const pctAprob = notas.length ? Math.round((aprobadas / notas.length) * 100) : 0;
  const activos = usuarios.filter((u) => u.activo).length;

  $('kpi-notas').textContent = String(notas.length);
  $('kpi-promedio').textContent = notas.length
    ? (notas.reduce((a, x) => a + Number(x.nota_final || 0), 0) / notas.length).toFixed(2)
    : '-';
  $('kpi-aprobacion').textContent = `${pctAprob}%`;
  $('kpi-activos').textContent = usuarios.length ? `${activos}/${usuarios.length}` : '-';

  const listaCursos = $('reporte-cursos');
  listaCursos.replaceChildren();
  const conNotas = materias.filter((m) => m.total_notas > 0);
  if (!conNotas.length) {
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = 'Sin datos académicos.';
    listaCursos.appendChild(p);
  } else {
    for (const m of conNotas) {
      const pct = (Number(m.promedio) / 10) * 100;
      const variante = Number(m.promedio) >= 7 ? 'ok' : 'warn';
      listaCursos.appendChild(
        crearFilaBarra({
          etiqueta: `${m.codigo} · ${m.nombre}`,
          valorTexto: Number(m.promedio).toFixed(2),
          porcentaje: pct,
          variante,
          onClick: () => onAbrirCurso(m),
        })
      );
    }
  }

  const listaRoles = $('reporte-roles');
  listaRoles.replaceChildren();
  const totalU = usuarios.length || 1;
  const grupos = [
    ['Estudiantes', usuarios.filter((u) => u.rol === 'estudiante')],
    ['Docentes', usuarios.filter((u) => u.rol === 'docente')],
    ['Administradores', usuarios.filter((u) => u.rol === 'administrador')],
  ];
  for (const [nombre, arr] of grupos) {
    const act = arr.filter((u) => u.activo).length;
    listaRoles.appendChild(
      crearFilaBarra({
        etiqueta: nombre,
        valorTexto: `${act}/${arr.length}`,
        porcentaje: (arr.length / totalU) * 100,
      })
    );
  }
}

export function renderMiPerfil({ perfilData, notas, materias }) {
  const u = perfilData.usuario;
  $('mi-perfil-avatar').textContent = iniciales(u.nombre_completo);
  $('mi-perfil-nombre').textContent = u.nombre_completo;
  $('mi-perfil-correo').textContent = u.correo;
  $('mi-perfil-input-nombre').value = u.nombre_completo;

  const badge = $('mi-perfil-rol');
  badge.className = badgeRol(u.rol).className;
  badge.textContent = u.rol;

  $('perfil-id').textContent = `#${u.id}`;
  $('perfil-sesiones').textContent = String(perfilData.sesionesActivas);
  $('perfil-totp').textContent = u.totp_habilitado ? 'Activo' : 'Inactivo';
  $('perfil-jti').textContent = perfilData.jtiActual || '-';

  const tbody = $('mi-perfil-notas-tbody');
  let propias = notas;
  if (u.rol === 'estudiante') {
    propias = notas.filter((n) => Number(n.estudiante_id) === Number(u.id));
    $('mi-perfil-sub').textContent = 'Tus calificaciones registradas';
  } else if (u.rol === 'docente') {
    propias = notas.filter((n) => Number(n.docente_id) === Number(u.id));
    const misMat = materias.filter((m) => Number(m.docente_id) === Number(u.id)).length;
    $('mi-perfil-sub').textContent = `${misMat} curso(s) a cargo · ${propias.length} nota(s)`;
  } else {
    $('mi-perfil-sub').textContent = `Vista global (${notas.length} registros)`;
  }

  if (!propias.length) {
    filaMensaje(tbody, 5, 'Sin registros asociados a esta cuenta.');
    return;
  }
  tbody.replaceChildren();
  for (const n of propias) {
    const tr = document.createElement('tr');
    const cMat = document.createElement('td');
    cMat.textContent = `${n.materia_codigo} · ${n.materia_nombre}`;
    const cEst = document.createElement('td');
    cEst.textContent = n.estudiante;
    const cP1 = document.createElement('td');
    cP1.className = 'num';
    cP1.textContent = Number(n.parcial_1).toFixed(2);
    const cP2 = document.createElement('td');
    cP2.className = 'num';
    cP2.textContent = Number(n.parcial_2).toFixed(2);
    const cFin = document.createElement('td');
    cFin.className = 'num';
    cFin.appendChild(badgeNota(n.nota_final));
    tr.append(cMat, cEst, cP1, cP2, cFin);
    tbody.appendChild(tr);
  }
}

export function abrirFichaPersona({ usuario, notas, materias }) {
  $('ficha-avatar').textContent = iniciales(usuario.nombre_completo);
  $('ficha-nombre').textContent = usuario.nombre_completo;
  $('ficha-correo').textContent = usuario.correo;

  const bRol = $('ficha-rol');
  bRol.className = badgeRol(usuario.rol).className;
  bRol.textContent = usuario.rol;

  const bEst = $('ficha-estado');
  bEst.className = usuario.activo ? 'badge badge-ok' : 'badge badge-err';
  bEst.textContent = usuario.activo ? 'Activo' : 'Inactivo';

  let relacionadas = [];
  if (usuario.rol === 'estudiante') {
    relacionadas = notas.filter((n) => Number(n.estudiante_id) === Number(usuario.id));
    $('ficha-resumen').textContent = `Historial académico (${relacionadas.length} materia(s))`;
  } else if (usuario.rol === 'docente') {
    relacionadas = notas.filter((n) => Number(n.docente_id) === Number(usuario.id));
    const cursos = materias
      .filter((m) => Number(m.docente_id) === Number(usuario.id))
      .map((m) => m.codigo)
      .join(', ');
    $('ficha-resumen').textContent = `Cursos dictados: ${cursos || 'ninguno'} (${relacionadas.length} nota(s))`;
  } else {
    $('ficha-resumen').textContent = 'Cuenta administrativa del sistema';
  }

  const tbody = $('ficha-notas-tbody');
  if (!relacionadas.length) {
    filaMensaje(tbody, 5, 'Sin calificaciones asociadas.');
  } else {
    tbody.replaceChildren();
    for (const n of relacionadas) {
      const tr = document.createElement('tr');
      const cMat = document.createElement('td');
      cMat.textContent = `${n.materia_codigo} · ${n.materia_nombre}`;
      const cOtra = document.createElement('td');
      cOtra.textContent = usuario.rol === 'docente' ? n.estudiante : n.docente;
      const cP1 = document.createElement('td');
      cP1.className = 'num';
      cP1.textContent = Number(n.parcial_1).toFixed(2);
      const cP2 = document.createElement('td');
      cP2.className = 'num';
      cP2.textContent = Number(n.parcial_2).toFixed(2);
      const cFin = document.createElement('td');
      cFin.className = 'num';
      cFin.appendChild(badgeNota(n.nota_final));
      tr.append(cMat, cOtra, cP1, cP2, cFin);
      tbody.appendChild(tr);
    }
  }
  abrirModal('modal-ficha');
}
