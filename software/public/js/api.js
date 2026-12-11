'use strict';

/**
 * Capa de comunicacion HTTP y sesion local (unica fuente de verdad para fetch).
 *
 * CTL-T1-C03: cuando el access vence, un unico refresh compartido renueva la
 * pareja de tokens y reintenta una sola vez el request original.
 */
const STORAGE_TOKEN = 'sga_access_token';
const STORAGE_REFRESH = 'sga_refresh_token';

const RUTAS_SIN_REFRESH = new Set([
  '/api/auth/login',
  '/api/auth/refresh',
  '/api/auth/totp/verificar',
]);

let refrescoEnCurso = null;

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

function avisarSesionExpirada() {
  window.dispatchEvent(new CustomEvent('sga:sesion-expirada'));
}

async function ejecutar(ruta, opciones) {
  const headers = { 'Content-Type': 'application/json', ...(opciones.headers || {}) };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const resp = await fetch(ruta, { ...opciones, headers });
  const data = await resp.json().catch(() => ({}));
  return { ok: resp.ok, status: resp.status, data };
}

/**
 * Renueva la sesion con una sola promesa compartida. Si el refresh falla,
 * limpia los tokens y avisa a la UI para volver al login.
 */
export function renovarSesion() {
  if (refrescoEnCurso) return refrescoEnCurso;

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    limpiarTokens();
    avisarSesionExpirada();
    return Promise.resolve(false);
  }

  refrescoEnCurso = (async () => {
    try {
      const resp = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.accessToken || !data.refreshToken) {
        limpiarTokens();
        avisarSesionExpirada();
        return false;
      }
      guardarTokens(data.accessToken, data.refreshToken);
      return true;
    } catch (_err) {
      limpiarTokens();
      avisarSesionExpirada();
      return false;
    } finally {
      refrescoEnCurso = null;
    }
  })();

  return refrescoEnCurso;
}

export async function apiRequest(ruta, opciones = {}, reintentado = false) {
  const res = await ejecutar(ruta, opciones);
  if (res.status !== 401 || RUTAS_SIN_REFRESH.has(ruta)) {
    return res;
  }

  if (!reintentado) {
    const renovado = await renovarSesion();
    if (renovado) {
      return apiRequest(ruta, opciones, true);
    }
    return res;
  }

  // El refresh fue exitoso pero el endpoint sigue devolviendo 401: la sesion
  // ya no es utilizable. Se evita un segundo refresh y se vuelve al login.
  limpiarTokens();
  avisarSesionExpirada();
  return res;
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
