'use strict';

/**
 * Helpers de interfaz reutilizables (iconos SVG, interruptores, selects, badges, toasts, modales).
 */
const SVG_NS = 'http://www.w3.org/2000/svg';

export const $ = (id) => document.getElementById(id);

export function crearIcono(nombre, clase = 'ico') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', clase);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `#ico-${nombre}`);
  svg.appendChild(use);
  return svg;
}

export function crearBotonIcono({ icono, label, clase = 'icon-btn', onClick }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = clase;
  btn.title = label;
  btn.setAttribute('aria-label', label);
  btn.appendChild(crearIcono(icono, 'ico ico-sm'));
  btn.addEventListener('click', onClick);
  return btn;
}

export function crearInterruptor({ activo, label, onChange }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'switch';
  btn.setAttribute('role', 'switch');
  btn.setAttribute('aria-checked', String(Boolean(activo)));
  btn.setAttribute('aria-label', label);
  btn.title = label;
  btn.addEventListener('click', () => {
    const nuevoEstado = btn.getAttribute('aria-checked') !== 'true';
    onChange(nuevoEstado, btn);
  });
  return btn;
}

export function poblarSelect(selectEl, items, { placeholder, getValue, getLabel, valorActual = '' }) {
  selectEl.replaceChildren();
  if (placeholder !== undefined) {
    const opt0 = document.createElement('option');
    opt0.value = '';
    opt0.textContent = placeholder;
    selectEl.appendChild(opt0);
  }
  for (const item of items) {
    const opt = document.createElement('option');
    opt.value = String(getValue(item));
    opt.textContent = getLabel(item);
    selectEl.appendChild(opt);
  }
  if (valorActual) {
    selectEl.value = String(valorActual);
  }
}

export function toast(mensaje, tipo = 'ok') {
  const cont = $('toast-container');
  const el = document.createElement('div');
  el.className = tipo === 'err' ? 'toast toast-err' : 'toast';
  el.textContent = mensaje;
  cont.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

export function abrirModal(id) {
  $(id).classList.remove('hidden');
}

export function cerrarModal(id) {
  $(id).classList.add('hidden');
}

export function badgeRol(rol) {
  const span = document.createElement('span');
  const map = {
    administrador: 'badge badge-admin',
    docente: 'badge badge-docente',
    estudiante: 'badge badge-estudiante',
  };
  span.className = map[rol] || 'badge badge-neutral';
  span.textContent = rol || '-';
  return span;
}

export function badgeNota(valor) {
  const n = Number(valor);
  const span = document.createElement('span');
  span.className = n >= 7 ? 'badge badge-ok' : 'badge badge-warn';
  span.textContent = Number.isNaN(n) ? '-' : n.toFixed(2);
  return span;
}

export function iniciales(nombre) {
  const partes = String(nombre || 'U').trim().split(/\s+/);
  return partes.slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || 'U';
}

export function filaMensaje(tbody, colSpan, texto) {
  tbody.replaceChildren();
  const tr = document.createElement('tr');
  const td = document.createElement('td');
  td.colSpan = colSpan;
  td.className = 'muted';
  td.textContent = texto;
  tr.appendChild(td);
  tbody.appendChild(tr);
}

export function paginarLista(lista, paginaSolicitada, porPagina = 6) {
  const totalItems = lista.length;
  const totalPaginas = Math.max(1, Math.ceil(totalItems / porPagina));
  const pagina = Math.min(Math.max(1, paginaSolicitada), totalPaginas);
  const inicio = (pagina - 1) * porPagina;
  return {
    items: lista.slice(inicio, inicio + porPagina),
    pagina,
    totalPaginas,
    totalItems,
    porPagina,
  };
}

export function renderPaginacion(contenedor, { pagina, totalPaginas, totalItems, porPagina, onCambiar }) {
  contenedor.replaceChildren();
  if (totalItems === 0) {
    contenedor.classList.add('hidden');
    return;
  }
  contenedor.classList.remove('hidden');

  const desde = (pagina - 1) * porPagina + 1;
  const hasta = Math.min(totalItems, pagina * porPagina);

  const info = document.createElement('span');
  info.textContent = `${desde}-${hasta} de ${totalItems}`;

  const controls = document.createElement('div');
  controls.className = 'pager-controls';

  const btnPrev = crearBotonIcono({
    icono: 'chevron',
    label: 'Página anterior',
    clase: 'icon-btn',
    onClick: () => onCambiar(pagina - 1),
  });
  btnPrev.disabled = pagina <= 1;

  const pageLabel = document.createElement('span');
  pageLabel.className = 'pager-page';
  pageLabel.textContent = `${pagina} / ${totalPaginas}`;

  const btnNext = crearBotonIcono({
    icono: 'chevron',
    label: 'Página siguiente',
    clase: 'icon-btn',
    onClick: () => onCambiar(pagina + 1),
  });
  btnNext.querySelector('svg').classList.add('ico-flip');
  btnNext.disabled = pagina >= totalPaginas;

  controls.append(btnPrev, pageLabel, btnNext);
  contenedor.append(info, controls);
}
