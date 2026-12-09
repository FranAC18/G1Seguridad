#!/usr/bin/env bash
# Sondeo HTTP de C4 para ENSAYAR la verificacion IAM del SGA (ATA-02, 03, 04, 05 y EXT-01..05).
#
# IMPORTANTE: esto es un ensayo reproducible. NO sustituye los comandos oficiales de C2:
# para la evidencia de Gate 4 se deben usar los comandos exactos de GRUPO_2_DIAGNOSTICO.
# ATA-01 y ATA-06 (fuerza bruta / credential stuffing) requieren la herramienta de C2
# (Hydra o Burp) y no se hacen aqui; solo se comparan los mensajes de error de login.
#
# Uso:
#   bash sondeo_http.sh [URL_BASE] [ETIQUETA]
#   Ejemplo: bash sondeo_http.sh http://127.0.0.1:3000 v0.1-repo
#
# Solo contra el laboratorio local (127.0.0.1) con cuentas @example.test.
# El script solo OBSERVA y registra codigos HTTP; no decide si algo "pasa" o "falla".
# Las sondas que modifican datos restauran el valor original (mejor esfuerzo);
# aun asi, restaure la BD despues con: bash iniciar.sh --reset
#
# Requisitos: bash, curl, jq.

set -u

BASE="${1:-http://127.0.0.1:3000}"
ETIQUETA="${2:-sin-etiqueta}"

case "$BASE" in
  http://127.0.0.1:*|http://localhost:*|http://\[::1\]:*) ;;
  *) echo "Rechazado: solo se permite el laboratorio local (127.0.0.1)." >&2; exit 2 ;;
esac
for cmd in curl jq; do
  command -v "$cmd" >/dev/null 2>&1 || { echo "Falta '$cmd'." >&2; exit 2; }
done

SELLO="$(date +%Y%m%d-%H%M%S)"
SALIDA="sondeo_${ETIQUETA}_${SELLO}"
mkdir -p "$SALIDA/raw"
RESUMEN="$SALIDA/resumen.tsv"
printf 'id\tpeticion\tactor\thttp\tobservacion\n' > "$RESUMEN"

# req ID METODO RUTA TOKEN CUERPO  -> imprime el codigo HTTP; cuerpo en raw/ID.json
req() {
  local id="$1" metodo="$2" ruta="$3" token="${4:-}" cuerpo="${5:-}"
  local args=(-s -o "$SALIDA/raw/${id}.json" -w '%{http_code}' -X "$metodo" "$BASE$ruta")
  [ -n "$token" ] && args+=(-H "Authorization: Bearer $token")
  [ -n "$cuerpo" ] && args+=(-H 'Content-Type: application/json' -d "$cuerpo")
  curl "${args[@]}"
}

# anotar ID "METODO RUTA" ACTOR HTTP OBSERVACION
anotar() {
  printf '%s\t%s\t%s\t%s\t%s\n' "$1" "$2" "$3" "$4" "${5:-}" | tee -a "$RESUMEN"
}

campo() { jq -r "$2" "$SALIDA/raw/$1.json" 2>/dev/null; }

login() {  # login ID CORREO CONTRASENA -> codigo; cuerpo en raw/ID.json
  req "$1" POST /api/auth/login "" "{\"correo\":\"$2\",\"contrasena\":\"$3\"}"
}

{
  echo "etiqueta: $ETIQUETA"
  echo "base: $BASE"
  echo "fecha: $(date -Is)"
  echo "curl: $(curl --version | head -1)"
  echo "sha_repo_local: $(git rev-parse HEAD 2>/dev/null || echo desconocido)"
} > "$SALIDA/meta.txt"

echo "== Salud =="
c=$(req SALUD GET /api/health); anotar SALUD "GET /api/health" - "$c"
[ "$c" = "200" ] || { echo "El SGA no responde en $BASE." >&2; exit 1; }

# Cuentas del seed (08_usuarios_prueba.md)
c=$(login L-ADMIN admin1@example.test 'AdminLab2026!'); anotar L-ADMIN "POST /api/auth/login" admin1 "$c"
ADMIN=$(campo L-ADMIN .accessToken)
c=$(login L-EST1 estudiante1@example.test 'Estudiante123'); anotar L-EST1 "POST /api/auth/login" estudiante1 "$c"
EST1=$(campo L-EST1 .accessToken)
[ -n "$ADMIN" ] && [ "$ADMIN" != null ] && [ -n "$EST1" ] && [ "$EST1" != null ] || {
  echo "No se pudo iniciar sesion con las cuentas base." >&2; exit 1; }

echo; echo "== ATA-01 (solo mensajes de login, sin fuerza bruta) =="
c=$(login A01-NOEXISTE nadie@example.test 'x'); anotar A01-NOEXISTE "login usuario inexistente" - "$c" "$(campo A01-NOEXISTE .error)"
c=$(login A01-CLAVEMAL estudiante1@example.test 'incorrecta'); anotar A01-CLAVEMAL "login clave incorrecta" estudiante1 "$c" "$(campo A01-CLAVEMAL .error)"

echo; echo "== ATA-02 / EXT-02 / EXT-03: acceso a objetos ajenos como estudiante1 =="
NOTA2_ORIG=$(req ORIG-NOTA2 GET /api/notas/2 "$ADMIN" >/dev/null; jq -c '.nota | {parcial_1, parcial_2, observacion}' "$SALIDA/raw/ORIG-NOTA2.json")
c=$(req A02-NOTA-PROPIA GET /api/notas/1 "$EST1"); anotar A02-NOTA-PROPIA "GET /api/notas/1 (control)" estudiante1 "$c"
c=$(req A02-NOTA2 GET /api/notas/2 "$EST1"); anotar A02-NOTA2 "GET /api/notas/2 (de estudiante2)" estudiante1 "$c" "estudiante=$(campo A02-NOTA2 .nota.estudiante)"
c=$(req A02-MATRICULA2 GET /api/matriculas/2 "$EST1"); anotar A02-MATRICULA2 "GET /api/matriculas/2" estudiante1 "$c"
c=$(req A02-USUARIO1 GET /api/usuarios/1 "$EST1"); anotar A02-USUARIO1 "GET /api/usuarios/1 (admin)" estudiante1 "$c" "correo=$(campo A02-USUARIO1 .usuario.correo)"
c=$(req A02-USUARIOS GET /api/usuarios "$EST1"); anotar A02-USUARIOS "GET /api/usuarios (lista)" estudiante1 "$c" "filas=$(campo A02-USUARIOS .total)"
c=$(req A02-AUDITORIA GET /api/auditoria "$EST1"); anotar A02-AUDITORIA "GET /api/auditoria" estudiante1 "$c" "filas=$(campo A02-AUDITORIA .total)"
c=$(req EXT03-NOTAS GET /api/notas "$EST1"); anotar EXT03-NOTAS "GET /api/notas (lista)" estudiante1 "$c" "filas=$(campo EXT03-NOTAS .total)"
c=$(req EXT03-MATRICULAS GET /api/matriculas "$EST1"); anotar EXT03-MATRICULAS "GET /api/matriculas (lista)" estudiante1 "$c" "filas=$(campo EXT03-MATRICULAS .total)"
c=$(req EXT02-MATERIA1 GET /api/materias/1 "$EST1"); anotar EXT02-MATERIA1 "GET /api/materias/1" estudiante1 "$c" "notas_visibles=$(campo EXT02-MATERIA1 '.notas | length')"
c=$(req A02-PUT-NOTA2 PUT /api/notas/2 "$EST1" '{"parcial_1":10,"parcial_2":10,"observacion":"sondeo C4"}'); anotar A02-PUT-NOTA2 "PUT /api/notas/2" estudiante1 "$c"
if [ "$c" = "200" ] && [ -n "$NOTA2_ORIG" ] && [ "$NOTA2_ORIG" != null ]; then
  rc=$(req RESTAURA-NOTA2 PUT /api/notas/2 "$ADMIN" "$NOTA2_ORIG"); anotar RESTAURA-NOTA2 "PUT /api/notas/2 (restaurar)" admin1 "$rc"
fi

echo; echo "== EXT-01 / EXT-04 / EXT-05: usuarios =="
NOMBRE8=$(req ORIG-USR8 GET /api/usuarios/8 "$ADMIN" >/dev/null; jq -r '.usuario.nombre_completo' "$SALIDA/raw/ORIG-USR8.json")
c=$(req EXT01-RENOMBRAR PATCH /api/usuarios/8 "$EST1" '{"nombre_completo":"Sondeo C4"}'); anotar EXT01-RENOMBRAR "PATCH /api/usuarios/8" estudiante1 "$c"
if [ "$c" = "200" ]; then
  rc=$(req RESTAURA-USR8 PATCH /api/usuarios/8 "$ADMIN" "{\"nombre_completo\":\"$NOMBRE8\"}"); anotar RESTAURA-USR8 "PATCH /api/usuarios/8 (restaurar)" admin1 "$rc"
fi
c=$(req EXT01-DESACTIVAR PATCH /api/usuarios/12/estado "$EST1" '{"activo":false}'); anotar EXT01-DESACTIVAR "PATCH /api/usuarios/12/estado" estudiante1 "$c"
if [ "$c" = "200" ]; then
  # EXT-04 y EXT-05 con la cuenta 12 desactivada: se necesita un refresh emitido antes
  req RESTAURA-USR12-A PATCH /api/usuarios/12/estado "$ADMIN" '{"activo":true}' >/dev/null
  login EXT04-LOGIN estudiante6@example.test 'EstudioLab6!' >/dev/null
  R12=$(campo EXT04-LOGIN .refreshToken)
  req EXT04-DESACT PATCH /api/usuarios/12/estado "$ADMIN" '{"activo":false}' >/dev/null
  c=$(req EXT04-REFRESH POST /api/auth/refresh "" "{\"refreshToken\":\"$R12\"}"); anotar EXT04-REFRESH "POST /api/auth/refresh (cuenta desactivada)" estudiante6 "$c"
  c=$(login EXT05-INACTIVA estudiante6@example.test 'clave-incorrecta'); anotar EXT05-INACTIVA "login cuenta inactiva con clave incorrecta" estudiante6 "$c" "$(campo EXT05-INACTIVA .error)"
  rc=$(req RESTAURA-USR12 PATCH /api/usuarios/12/estado "$ADMIN" '{"activo":true}'); anotar RESTAURA-USR12 "PATCH /api/usuarios/12/estado (restaurar)" admin1 "$rc"
else
  echo "(EXT-04 y EXT-05 se omiten: no se pudo desactivar la cuenta 12 como estudiante1; pruebelo con un admin si hace falta)"
fi

echo; echo "== ATA-03: token y refresh tras logout (estudiante4) =="
login A03-LOGIN estudiante4@example.test 'Campus2026!' >/dev/null
T=$(campo A03-LOGIN .accessToken); R=$(campo A03-LOGIN .refreshToken)
c=$(req A03-PERFIL-ANTES GET /api/auth/perfil "$T"); anotar A03-PERFIL-ANTES "GET /api/auth/perfil (antes de logout)" estudiante4 "$c"
c=$(req A03-LOGOUT POST /api/auth/logout "$T"); anotar A03-LOGOUT "POST /api/auth/logout" estudiante4 "$c"
c=$(req A03-PERFIL-DESPUES GET /api/auth/perfil "$T"); anotar A03-PERFIL-DESPUES "GET /api/auth/perfil (token tras logout)" estudiante4 "$c"
c=$(req A03-REFRESH-1 POST /api/auth/refresh "" "{\"refreshToken\":\"$R\"}"); anotar A03-REFRESH-1 "POST /api/auth/refresh (1.a vez, tras logout)" estudiante4 "$c" "refresh_devuelto_igual=$([ "$(campo A03-REFRESH-1 .refreshToken)" = "$R" ] && echo si || echo no)"
c=$(req A03-REFRESH-2 POST /api/auth/refresh "" "{\"refreshToken\":\"$R\"}"); anotar A03-REFRESH-2 "POST /api/auth/refresh (2.a vez, mismo refresh)" estudiante4 "$c"

echo; echo "== ATA-05: sesiones concurrentes (estudiante4) =="
login A05-LOGIN-1 estudiante4@example.test 'Campus2026!' >/dev/null
T1=$(campo A05-LOGIN-1 .accessToken)
c=$(login A05-LOGIN-2 estudiante4@example.test 'Campus2026!'); T2=$(campo A05-LOGIN-2 .accessToken)
anotar A05-LOGIN-2 "2.o login simultaneo" estudiante4 "$c" "sesionesActivas=$(campo A05-LOGIN-2 .sesionesActivas)"
c=$(req A05-TOKEN-1 GET /api/auth/perfil "$T1"); anotar A05-TOKEN-1 "GET /api/auth/perfil (token del 1.er login)" estudiante4 "$c"
c=$(req A05-TOKEN-2 GET /api/auth/perfil "$T2"); anotar A05-TOKEN-2 "GET /api/auth/perfil (token del 2.o login)" estudiante4 "$c"

echo; echo "== ATA-04: login solo con contrasena (estudiante5) =="
c=$(login A04-LOGIN estudiante5@example.test 'EstudioLab5!'); anotar A04-LOGIN "login sin codigo TOTP" estudiante5 "$c" "mfa_required=$(campo A04-LOGIN '.mfa_required // false'); token_emitido=$([ -n "$(campo A04-LOGIN '.accessToken // empty')" ] && echo si || echo no)"

echo
echo "Listo. Resumen: $RESUMEN"
echo "Cuerpos de respuesta y metadatos en: $SALIDA/"
echo "Recomendado ahora: bash iniciar.sh --reset"
