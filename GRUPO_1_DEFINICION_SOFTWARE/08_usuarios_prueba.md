# 08 — Usuarios Ficticios de Prueba (Laboratorio Local)

Todas las cuentas pertenecen al dominio reservado `@example.test` (RFC 2606) y corresponden a identidades 100 % ficticias generadas en `datos_ficticios/seed.sql`.

| ID | Nombre ficticio | Correo | Rol | Contraseña de laboratorio (`v0.1`) | Uso sugerido en diagnóstico (`C2`) y verificación (`C4`) |
|---|---|---|---|---|---|
| 1 | Elena Navarro (Admin) | `admin1@example.test` | `administrador` | `AdminLab2026!` | Administración, CRUD completo, auditoría |
| 2 | Mateo Salazar (Admin) | `admin2@example.test` | `administrador` | `SoporteLab2026!` | Segundo administrador (separación de cuentas) |
| 3 | Camila Paredes | `docente1@example.test` | `docente` | `DocenteLab1!` | Dueña de materias 1, 2, 9 (notas 1, 2, 3, 12) |
| 4 | Diego Morales | `docente2@example.test` | `docente` | `DocenteLab2!` | Dueño de materias 3, 4, 10 (notas 4, 5, 7, 8) |
| 5 | Valeria Cardenas | `docente3@example.test` | `docente` | `Verano2026!` | Contraseña compartida para `ATA-06` (credential stuffing) |
| 6 | Andres Villalva | `docente4@example.test` | `docente` | `DocenteLab4!` | Dueño de materias 7, 8 (notas 10, 11) |
| 7 | Lucia Mendoza | `estudiante1@example.test` | `estudiante` | `Estudiante123` | **Objetivo `ATA-01`**, **Actor A en `ATA-02`** (dueña de notas 1 y 7) |
| 8 | Carlos Benitez | `estudiante2@example.test` | `estudiante` | `Verano2026!` | **Víctima B en `ATA-02`** (dueño de notas 2 y 8) + `ATA-06` |
| 9 | Sofia Proano | `estudiante3@example.test` | `estudiante` | `Verano2026!` | Cuenta comprometida en `ATA-06` (credential stuffing) |
| 10 | Daniela Vera | `estudiante4@example.test` | `estudiante` | `Campus2026!` | Pruebas `ATA-03` (logout/replay) y `ATA-05` (sesión concurrente) |
| 11 | Gabriel Ortiz | `estudiante5@example.test` | `estudiante` | `EstudioLab5!` | Pruebas de regresión y TOTP (`ATA-04`) |
| 12 | Paula Herrera | `estudiante6@example.test` | `estudiante` | `EstudioLab6!` | Pruebas de regresión |

> **Regla ética (§8.6):** Nunca reutilizar estas contraseñas en cuentas reales. Al cierre del proyecto (Gate 6), las cuentas de laboratorio permanecen aisladas únicamente en el seed ficticio.
