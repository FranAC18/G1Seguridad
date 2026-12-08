# 02 — Descripción Técnica

## Stack tecnológico

| Capa | Tecnología | Versión base verificada | Rol |
|---|---|---|---|
| Runtime | Node.js | `v24.12.0` (compatible `>= 20 LTS`) | Ejecución del servidor y scripts de BD |
| Gestor de paquetes | npm | `11.18.0` | Dependencias fijadas mediante `package-lock.json` |
| Backend HTTP | Express | `^4.21.2` | API REST y servidor de estáticos SPA |
| Base de datos | PostgreSQL | `16` (Docker) / `18` (local) | Persistencia relacional de usuarios, notas, sesiones y auditoría |
| Cliente BD | `pg` | `^8.13.1` | Pool de conexiones y consultas parametrizadas |
| Tokens | `jsonwebtoken` | `^9.0.2` | Emisión y verificación JWT (a endurecer en `T1-C03`) |
| Logs HTTP | `morgan` | `^1.10.0` | Registro de peticiones para evidencias C2/C4 |
| Configuración | `dotenv` | `^16.4.7` | Carga de variables locales desde `.env` |
| Frontend | HTML5 + CSS3 + JS vanilla | Sin framework / sin bundler | SPA ejecutable 100 % offline |
| Contenedores (opcional) | Docker Compose | `v5.0.2` (`postgres:16-alpine`) | Base de datos aislada reproducible |

## Puertos y red de laboratorio

| Servicio | Host | Puerto por defecto | Alcance |
|---|---|---|---|
| API REST + SPA SGA | `127.0.0.1` | `3000` (`PORT`) | Solo loopback local |
| PostgreSQL (Docker Compose) | `127.0.0.1` | `5433` (`DB_PORT`) | Solo loopback local (evita colisión con `5432` local) |
| PostgreSQL (instalación local) | `127.0.0.1` | `5432` (`DB_PORT`) | Solo loopback local |

## Variables de entorno (`.env.example`)
- `NODE_ENV`: entorno (`development` o `test`).
- `HOST` / `PORT`: dirección y puerto del servidor (`127.0.0.1:3000`).
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (o `DATABASE_URL`): conexión a PostgreSQL.
- `JWT_SECRET`, `JWT_EXPIRES_IN`: firma y expiración del token de laboratorio.

## Operación sin Internet
Tras ejecutar `npm ci` una vez (y descargar la imagen `postgres:16-alpine` si se usa Docker), el sistema no consume CDNs, fuentes externas ni servicios de terceros: opera 100 % en red local aislada.
