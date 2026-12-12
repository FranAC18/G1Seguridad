'use strict';

/**
 * Renderizadores de tablas y vistas interactivas (Calificaciones en linea, Cursos, Personas con interruptor).
 */
import { $, crearBotonIcono, crearInterruptor, badgeRol, badgeNota, filaMensaje } from './ui.js';

function crearFilaNotaEditable(n, { onGuardarInline, onEditarModal, onEliminar, mostrarMateria = true, soloLectura = false }) {
  const tr = document.createElement('tr');

  const cId = document.createElement('td');
  cId.textContent = `#${n.id}`;
  tr.appendChild(cId);

  if (mostrarMateria) {
    const cMat = document.createElement('td');
    const code = document.createElement('code');
    code.textContent = n.materia_codigo;
    cMat.append(code, document.createTextNode(` ${n.materia_nombre}`));
    tr.appendChild(cMat);
  }

  const cEst = document.createElement('td');
  cEst.textContent = `${n.estudiante} (#${n.estudiante_id})`;
  tr.appendChild(cEst);

  if (mostrarMateria) {
    const cDoc = document.createElement('td');
    cDoc.textContent = n.docente;
    tr.appendChild(cDoc);
  }

  const inP1 = document.createElement('input');
  inP1.type = 'number';
  inP1.className = 'inline-num';
  inP1.step = '0.01';
  inP1.min = '0';
  inP1.max = '10';
  inP1.value = Number(n.parcial_1).toFixed(2);
  inP1.disabled = soloLectura;
  inP1.setAttribute('aria-label', `Parcial 1 nota #${n.id}`);

  const inP2 = document.createElement('input');
  inP2.type = 'number';
  inP2.className = 'inline-num';
  inP2.step = '0.01';
  inP2.min = '0';
  inP2.max = '10';
  inP2.value = Number(n.parcial_2).toFixed(2);
  inP2.disabled = soloLectura;
  inP2.setAttribute('aria-label', `Parcial 2 nota #${n.id}`);

  const cP1 = document.createElement('td');
  cP1.className = 'num';
  cP1.appendChild(inP1);

  const cP2 = document.createElement('td');
  cP2.className = 'num';
  cP2.appendChild(inP2);

  const cFin = document.createElement('td');
  cFin.className = 'num';
  const finBadge = badgeNota(n.nota_final);
  cFin.appendChild(finBadge);

  const recalcular = () => {
    const v = (Number(inP1.value) + Number(inP2.value)) / 2;
    const nuevo = badgeNota(v);
    finBadge.className = nuevo.className;
    finBadge.textContent = nuevo.textContent;
  };
  inP1.addEventListener('input', recalcular);
  inP2.addEventListener('input', recalcular);

  const cObs = document.createElement('td');
  cObs.textContent = n.observacion || '-';

  const cAcc = document.createElement('td');
  if (!soloLectura) {
    const wrap = document.createElement('div');
    wrap.className = 'row-actions';
    wrap.append(
      crearBotonIcono({
        icono: 'check',
        label: `Guardar P1/P2 de nota #${n.id}`,
        clase: 'icon-btn icon-btn-ghost',
        onClick: () =>
          onGuardarInline(n, {
            parcial_1: Number(inP1.value),
            parcial_2: Number(inP2.value),
            observacion: n.observacion || '',
          }),
      }),
      crearBotonIcono({
        icono: 'edit',
        label: `Editar detalle nota #${n.id}`,
        clase: 'icon-btn icon-btn-ghost',
        onClick: () => onEditarModal(n),
      })
    );
    if (onEliminar) {
      wrap.appendChild(
        crearBotonIcono({
          icono: 'trash',
          label: `Eliminar nota #${n.id}`,
          clase: 'icon-btn icon-btn-ghost icon-btn-danger',
          onClick: () => onEliminar(n.id),
        })
      );
    }
    cAcc.appendChild(wrap);
  }

  tr.append(cP1, cP2, cFin, cObs, cAcc);
  return tr;
}

export function renderNotas(lista, callbacks) {
  const tbody = $('notas-tbody');
  if (!lista.length) {
    filaMensaje(tbody, 9, 'Sin resultados.');
    return;
  }
  tbody.replaceChildren();
  for (const n of lista) {
    tbody.appendChild(crearFilaNotaEditable(n, { ...callbacks, mostrarMateria: true }));
  }
}

export function renderCursos(materias, cursoActivoId, onSeleccionar) {
  const grid = $('cursos-grid');
  grid.replaceChildren();
  for (const m of materias) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `course-card${Number(cursoActivoId) === Number(m.id) ? ' active' : ''}`;

    const top = document.createElement('div');
    top.className = 'course-card-top';
    const code = document.createElement('code');
    code.textContent = m.codigo;
    const prom = badgeNota(m.promedio);
    top.append(code, prom);

    const title = document.createElement('strong');
    title.textContent = m.nombre;

    const meta = document.createElement('span');
    meta.className = 'course-card-meta';
    meta.textContent = `${m.docente} · ${m.total_notas} nota(s)`;

    card.append(top, title, meta);
    card.addEventListener('click', () => onSeleccionar(m));
    grid.appendChild(card);
  }
}

export function renderDetalleCurso(materia, notasCurso, callbacks) {
  $('curso-detalle-card').classList.remove('hidden');
  $('curso-detalle-titulo').textContent = `${materia.codigo} · ${materia.nombre}`;
  $('curso-detalle-docente').textContent = `Docente: ${materia.docente} · Periodo ${materia.periodo}`;

  const tbody = $('curso-notas-tbody');
  if (!notasCurso.length) {
    filaMensaje(tbody, 7, 'Este curso aún no tiene calificaciones registradas.');
    return;
  }
  tbody.replaceChildren();
  for (const n of notasCurso) {
    tbody.appendChild(crearFilaNotaEditable(n, { ...callbacks, mostrarMateria: false }));
  }
}

export function renderUsuarios(lista, { onToggleActivo, onVerPerfil }) {
  const tbody = $('usuarios-tbody');
  if (!lista.length) {
    filaMensaje(tbody, 7, 'Sin resultados.');
    return;
  }
  tbody.replaceChildren();

  for (const u of lista) {
    const tr = document.createElement('tr');
    const cId = document.createElement('td');
    cId.textContent = `#${u.id}`;

    const cNom = document.createElement('td');
    cNom.textContent = u.nombre_completo;

    const cCor = document.createElement('td');
    const code = document.createElement('code');
    code.textContent = u.correo;
    cCor.appendChild(code);

    const cRol = document.createElement('td');
    cRol.appendChild(badgeRol(u.rol));

    const cTotp = document.createElement('td');
    const bTotp = document.createElement('span');
    bTotp.className = u.totp_habilitado ? 'badge badge-ok' : 'badge badge-warn';
    bTotp.textContent = u.totp_habilitado ? 'Activo' : 'Inactivo';
    cTotp.appendChild(bTotp);

    const cEstado = document.createElement('td');
    const swWrap = document.createElement('div');
    swWrap.className = 'switch-cell';
    const sw = crearInterruptor({
      activo: u.activo,
      label: `Cambiar estado de ${u.nombre_completo}`,
      onChange: (nuevo, btn) => onToggleActivo(u, nuevo, btn),
    });
    const stTag = document.createElement('span');
    stTag.className = u.activo ? 'badge badge-ok' : 'badge badge-err';
    stTag.textContent = u.activo ? 'Activo' : 'Inactivo';
    swWrap.append(sw, stTag);
    cEstado.appendChild(swWrap);

    const cAcc = document.createElement('td');
    const wrap = document.createElement('div');
    wrap.className = 'row-actions';
    wrap.appendChild(
      crearBotonIcono({
        icono: 'user',
        label: `Ver ficha de ${u.nombre_completo}`,
        clase: 'icon-btn icon-btn-ghost',
        onClick: () => onVerPerfil(u),
      })
    );
    cAcc.appendChild(wrap);

    tr.append(cId, cNom, cCor, cRol, cTotp, cEstado, cAcc);
    tbody.appendChild(tr);
  }
}

export function renderMatriculas(lista, { onEliminar, puedeEliminar = true }) {
  const tbody = $('matriculas-tbody');
  if (!lista.length) {
    filaMensaje(tbody, 6, 'Sin resultados.');
    return;
  }
  tbody.replaceChildren();

  for (const m of lista) {
    const tr = document.createElement('tr');
    const cId = document.createElement('td');
    cId.textContent = `#${m.id}`;

    const cEst = document.createElement('td');
    cEst.textContent = `${m.estudiante} (#${m.estudiante_id})`;

    const cMat = document.createElement('td');
    const code = document.createElement('code');
    code.textContent = m.materia_codigo;
    cMat.append(code, document.createTextNode(` ${m.materia_nombre}`));

    const cPer = document.createElement('td');
    cPer.textContent = m.periodo;

    const cEstMat = document.createElement('td');
    const b = document.createElement('span');
    b.className = 'badge badge-ok';
    b.textContent = m.estado;
    cEstMat.appendChild(b);

    const cAcc = document.createElement('td');
    if (puedeEliminar) {
      const wrap = document.createElement('div');
      wrap.className = 'row-actions';
      wrap.appendChild(
        crearBotonIcono({
          icono: 'trash',
          label: `Eliminar matrícula #${m.id}`,
          clase: 'icon-btn icon-btn-ghost icon-btn-danger',
          onClick: () => onEliminar(m.id),
        })
      );
      cAcc.appendChild(wrap);
    }

    tr.append(cId, cEst, cMat, cPer, cEstMat, cAcc);
    tbody.appendChild(tr);
  }
}

export function renderAuditoria(lista) {
  const tbody = $('auditoria-tbody');
  if (!lista.length) {
    filaMensaje(tbody, 7, 'Sin eventos.');
    return;
  }
  tbody.replaceChildren();

  for (const ev of lista) {
    const tr = document.createElement('tr');
    const vals = [
      `#${ev.id}`,
      ev.evento,
      ev.recurso,
      ev.resultado,
      ev.ip_origen || '-',
      ev.detalle || '-',
      ev.creado_en ? new Date(ev.creado_en).toLocaleString('es-EC') : '-',
    ];
    for (const v of vals) {
      const td = document.createElement('td');
      td.textContent = String(v);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}
