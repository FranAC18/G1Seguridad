# 01 — Ficha del Software (SGA)

> **Nota de coordinación:** Borrador técnico preparado por Franklin para revisión y aprobación final de Jefferson (Coordinador / C1).

## Identificación
- **Nombre del software:** Sistema de Gestión Académica (SGA — Laboratorio IAM)
- **Versión congelada de diagnóstico:** `v0.1-repo`
- **Tema asignado (fijo):** Tema 1 — Gestión de Identidad y Accesos (IAM)
- **Decisión asociada:** `D-05` y `D-11` en `00_GOBIERNO/DECISIONES.md`

## Propósito
Administrar cuentas académicas, materias, matrículas y calificaciones en un entorno web con autenticación propia, API REST y base de datos relacional PostgreSQL. El sistema sirve como objeto único de auditoría para demostrar vulnerabilidades de identidad y acceso en `v0.1` (`C2`), implementar los seis controles mínimos del Tema 1 en `v0.3` (`C3`) y verificar antes/después en `v0.4` (`C4`).

## Alcance funcional (`v0.1`)
- Inicio y cierre de sesión propio mediante correo y contraseña (`/api/auth/login`, `/api/auth/logout`, `/api/auth/refresh`, `/api/auth/perfil`).
- Gestión (CRUD completo) de calificaciones (`/api/notas`) y matrículas (`/api/matriculas`).
- Consulta de usuarios (`/api/usuarios`) y eventos base de auditoría (`/api/auditoria`).
- Interfaz web ligera (SPA) servida desde el mismo servidor en `http://127.0.0.1:3000`.

## Fuera de alcance
- Despliegue en Internet o servidores productivos.
- Uso de credenciales o datos personales reales (solo dominio reservado `@example.test`).
- Controles ajenos al Tema 1 antes de cerrar Gate 3.

## Actores y roles del sistema
1. **Administrador (`administrador`):** gestiona usuarios, materias, matrículas, notas y consulta auditoría IAM.
2. **Docente (`docente`):** consulta su perfil, consulta matrículas y crea/lee/actualiza notas exclusivamente de sus materias asignadas.
3. **Estudiante (`estudiante`):** consulta únicamente su propio perfil, sus matrículas y sus calificaciones.
