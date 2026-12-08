# 03 — Arquitectura y Límites de Confianza

## Vista de componentes

```text
[Navegador / Burp / Hydra / curl]
              │  HTTP local (127.0.0.1:3000)
              ▼  ── Frontera de confianza 1 (Entrada HTTP / Cliente no confiable) ──
┌────────────────────────────────────────────────────────────────────┐
│  Servidor SGA (Node.js + Express)                                  │
│  ├── public/                SPA estática (HTML/CSS/JS)             │
│  ├── middleware/                                                   │
│  │   ├── autenticacion.js   Extracción y validación Bearer JWT     │
│  │   └── autorizacion.js    RBAC + propiedad (permisivo en v0.1)   │
│  ├── auth/                                                         │
│  │   ├── password.js        Hash contraseñas (SHA-1 en v0.1)       │
│  │   ├── totp.js            Gancho TOTP (inactivo en v0.1)         │
│  │   ├── tokens.js          Emisión JWT/refresh (24h en v0.1)      │
│  │   ├── sesiones.js        Registro sesiones (concurrente v0.1)   │
│  │   └── bloqueo.js         Gancho bloqueo (inactivo en v0.1)      │
│  └── routes/                auth, notas, matriculas, usuarios, aud │
└────────────────────────────────────────────────────────────────────┘
              │  TCP local (127.0.0.1:5432)
              ▼  ── Frontera de confianza 2 (Persistencia / Datos IAM) ──
┌────────────────────────────────────────────────────────────────────┐
│  PostgreSQL (sga_iam_lab)                                          │
│  usuarios · materias · matriculas · notas · sesiones ·             │
│  intentos_login · auditoria_iam                                    │
└────────────────────────────────────────────────────────────────────┘
```

## Límites de confianza clave para STRIDE (C2)

1. **Frontera 1 (Cliente → API REST):** todo lo que llega por HTTP (credenciales, cabecera `Authorization`, parámetros `:id`, cuerpo JSON) es no confiable. Aquí se manifiestan `ATA-01` (fuerza bruta), `ATA-02` (IDOR/BOLA), `ATA-03` (reutilización de token tras logout), `ATA-04` (bypass TOTP), `ATA-05` (sesiones concurrentes) y `ATA-06` (credential stuffing).
2. **Frontera 2 (API → PostgreSQL):** almacena hashes de contraseñas, secretos TOTP (cuando C3 los incorpore), estado de sesiones activas/revocadas y registros académicos. Aquí se verifica `INS-01` (formato de hash en BD).

## Diagramas fuente
Los diagramas editables de contexto, componentes y modelo de datos están en [`diagramas/`](diagramas/README.md).
