'use strict';

/**
 * Capa de comunicacion HTTP y sesion local (unica fuente de verdad para fetch).
 */
const STORAGE_TOKEN = 'sga_access_token';
const STORAGE_REFRESH = 'sga_refresh_token';

export function getToken() {
  return localStorage.getItem(STORAGE_TOKEN) || '';
}

export function getRefreshToken() {
  return localStorage.getItem(STORAGE_REFRESH) || '';
}

export function guardarTokens(accessToken, refreshToken) {
  if (accessToken) localStorage.setItem(STORAGE_TOKEN, accessToken);
  if (refreshToken) localStorage.setItem(STORAGE_REFRESH, refreshToken);
}

export function limpiarTokens() {
  localStorage.removeItem(STORAGE_TOKEN);
  localStorage.removeItem(STORAGE_REFRESH);
}

export async function apiRequest(ruta, opciones = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opciones.headers || {}) };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const resp = await fetch(ruta, { ...opciones, headers });
  const data = await resp.json().catch(() => ({}));
  return { ok: resp.ok, status: resp.status, data };
}

export async function apiFetch(ruta, opciones = {}) {
  const res = await apiRequest(ruta, opciones);
  if (!res.ok) {
    const err = new Error(res.data.error || `Error HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.data;
}
