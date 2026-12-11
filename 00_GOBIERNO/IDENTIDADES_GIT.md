# Registro de Identidades Git — Grupo 1

Verificación obligatoria (T-INT-04):

```bash
git log --format='%an <%ae>' | sort -u
```

Debe devolver **10 identidades distintas**, una por integrante, sin cuentas compartidas ni nombres genéricos (Regla R-06).

| # | Integrante | Célula | Rol principal | Usuario GitHub | Correo de commit | Estado en repo |
|---|---|---|---|---|---|---|
| 1 | Alex | C5 | QA documental / LaTeX | `@Dalex08` | *(completar al primer commit)* | Colaborador activo (write) |
| 2 | Bryan | C5 / C6 | Responsable normativo / Compilatio | `@papasfritasdev` *(confirmar)* | *(completar al primer commit)* | Colaborador activo (write) |
| 3 | Franklin Acero | C1 | Backend / DevOps / DIR | `@FranAC18` | `franklinacero18@hotmail.com` | Admin verificado |
| 4 | Jefferson Jordan | C1 | Coordinador / Auditor / Enlace docente | `@Jefferxx` | *(completar al primer commit)* | Colaborador activo (write) |
| 5 | Jordan | C4 / C6 | QA / Evidencias / Slides | `@Alava2003` | *(verificado en PRs #14–#18)* | Colaborador activo (write) |
| 6 | Jordy Caranqui | C4 | Pentester de verificación | `@JordyAC` | *(completar al aceptar)* | Invitado pendiente (write) |
| 7 | Landa | C3 | Frontend / IAM UI | `@Angellanda10` | `206247599+Angellanda10@users.noreply.github.com` | Colaborador activo (write) |
| 8 | Miguel Ángel Segovia | C2 | Responsable normativo / STRIDE | `@miguel2004-ctrl` | `miguel_angel_020904@outlook.com` | Verificado en PR #33 (`v0.2-diagnostico`) |
| 9 | Omar Figueroa | C3 | Backend / Subdelegado Integraciones | `@OmarFProg` | `omar.figueroa@espoch.edu.ec` | Colaborador activo (write) |
| 10 | Patricio | C2 | Pentester de diagnóstico | `@Patoexe` | *(completar al primer commit)* | Colaborador activo (write) |

> **Nota DIR:** 9 de 10 integrantes ya tienen acceso `write` activo y quedaron registrados en `.github/CODEOWNERS` y `00_GOBIERNO/CODEOWNERS`. Solo falta que `@JordyAC` acepte su invitación pendiente (la invitación duplicada `@OmarF-dsfx` puede cancelarse).

## Configuración recomendada por integrante

```bash
git config --global user.name "Nombre Apellido"
git config --global user.email "correo.asociado.a.github@dominio"
```
