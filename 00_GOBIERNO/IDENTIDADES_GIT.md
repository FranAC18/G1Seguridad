# Registro de Identidades Git — Grupo 1

Verificación obligatoria (T-INT-04):

```bash
git log --format='%an <%ae>' | sort -u
```

Debe devolver **10 identidades distintas**, una por integrante, sin cuentas compartidas ni nombres genéricos (Regla R-06).

| # | Integrante | Célula | Rol principal | Usuario GitHub | Correo de commit | Estado en repo |
|---|---|---|---|---|---|---|
| 1 | Alex | C5 | QA documental / LaTeX | `@Dalex08` | *(completar al primer commit)* | Colaborador activo (write) |
| 2 | Bryan | C5 / C6 | Responsable normativo / Compilatio | `@pendiente` | *(pendiente)* | Pendiente invitación |
| 3 | Franklin Acero | C1 | Backend / DevOps / DIR | `@FranAC18` | `franklinacero18@hotmail.com` | Admin verificado |
| 4 | Jefferson Jordan | C1 | Coordinador / Auditor / Enlace docente | `@Jefferxx` | *(completar al aceptar)* | Invitado (write) |
| 5 | Jordan | C4 / C6 | QA / Evidencias / Slides | `@pendiente` | *(pendiente)* | Pendiente invitación |
| 6 | Jordy Caranqui | C4 | Pentester de verificación | `@JordyAC` | *(completar al aceptar)* | Invitado (write) |
| 7 | Landa | C3 | Frontend / IAM UI | `@pendiente` | *(pendiente)* | Pendiente invitación |
| 8 | Miguel | C2 | Responsable normativo / STRIDE | `@pendiente` | *(pendiente)* | Pendiente invitación |
| 9 | Omar Figueroa | C3 | Backend / Subdelegado Integraciones | `@OmarFProg` | `omar.figueroa@espoch.edu.ec` | Cuenta autenticada con acceso de escritura (push dry-run OK) |
| 10 | Patricio | C2 | Pentester de diagnóstico | `@Patoexe` | *(completar al aceptar)* | Invitado (write) |

> **Pendiente C3:** Landa debe confirmar usuario GitHub y correo de commit. Sin ese dato no se puede completar `/GRUPO_3_ENDURECIMIENTO/` ni `/software/` en `CODEOWNERS` (bloquea la aprobación de PR de C02 y de la UI). Responsable: Landa; seguimiento: Omar (#19).
>
> **Invitación adicional registrada en GitHub:** `@Alava2003` (write, pendiente confirmar a qué integrante de la tabla anterior corresponde para actualizar su fila y `CODEOWNERS`).

## Configuración recomendada por integrante

```bash
git config --global user.name "Nombre Apellido"
git config --global user.email "correo.asociado.a.github@dominio"
```
