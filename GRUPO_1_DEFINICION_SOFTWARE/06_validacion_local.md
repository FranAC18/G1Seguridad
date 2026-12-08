# 06 — Validación de Entorno Local (Checklist Gate 1)

Objetivo: comprobar que una persona ajena a la configuración inicial clona el repositorio, sigue `05_entorno_local.md` y ejecuta **login + CRUD + API** en **≤ 15 minutos**.

## Checklist de validación

- [ ] Clon limpio en directorio nuevo (`git clone ...`)
- [ ] Copia de `.env.example` a `.env` sin secretos reales
- [ ] PostgreSQL levantado (Docker o local) y `npm run reset` completado sin errores
- [ ] Servidor iniciado (`npm run dev`) en `http://127.0.0.1:3000`
- [ ] `GET /api/health` responde `200` con `"bd": "conectada"`
- [ ] `npm run smoke` pasa 100 % (`0 failed`)
- [ ] Login manual desde navegador con `admin1@example.test` y `estudiante1@example.test`
- [ ] CRUD de notas probado en interfaz y API
- [ ] Operación verificada sin acceso a Internet tras `npm ci`

## Registro de ejecución

| Campo | Valor |
|---|---|
| Validador (ajeno a C1 o revisión cruzada) | *(Completar antes de Gate 1)* |
| Fecha y hora | |
| Tiempo total desde clon limpio | min (objetivo ≤ 15 min) |
| SHA probado | *(SHA de `v0.1-repo`)* |
| Capturas adjuntas | `EV-C1-DEF-SMOKE-01.png` (login), `EV-C1-DEF-SMOKE-02.png` (CRUD), `EV-C1-DEF-SMOKE-03.png` (API/smoke) |
| Firma / VoBo | |
