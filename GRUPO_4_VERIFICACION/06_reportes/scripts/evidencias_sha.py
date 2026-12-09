#!/usr/bin/env python3
"""Herramienta de evidencias de C4: calcula y verifica SHA256 (Regla R-08/R-09).

Uso:
  python3 evidencias_sha.py hash  <archivo> [<archivo> ...]
      Imprime SHA256, tamano y limite de 5 MB por archivo, y una fila lista
      para pegar en el indice maestro (evidencias/README.md).

  python3 evidencias_sha.py verify <indice.md> [<indice.md> ...]
      Revisa cada fila de tabla Markdown que tenga un enlace a un archivo local
      y un SHA256 de 64 hex: recalcula el hash y marca OK / FALLA / FALTA.
      Las rutas de los enlaces se resuelven respecto a la carpeta del indice.

Solo lee archivos; no modifica nada. Codigo de salida 1 si hay FALLA o FALTA.
"""
import hashlib
import re
import sys
from pathlib import Path

LIMITE_BYTES = 5_000_000
RE_HASH = re.compile(r"`([0-9a-fA-F]{64})`")
RE_ENLACE = re.compile(r"\]\(([^)#\s]+)\)")


def sha256(ruta: Path) -> str:
    h = hashlib.sha256()
    with ruta.open("rb") as f:
        for bloque in iter(lambda: f.read(1024 * 1024), b""):
            h.update(bloque)
    return h.hexdigest()


def comando_hash(archivos):
    codigo = 0
    for a in archivos:
        ruta = Path(a)
        if not ruta.is_file():
            print(f"FALTA  {a}")
            codigo = 1
            continue
        tam = ruta.stat().st_size
        aviso = "  [SUPERA 5 MB: subir a Drive, no a Git]" if tam > LIMITE_BYTES else ""
        digest = sha256(ruta)
        print(f"{digest}  {tam:>9} B  {a}{aviso}")
        print(f"| `EV-...` | C4 | ... | ... | [`{ruta.name}`]({a}) | `{digest}` |")
        if tam > LIMITE_BYTES:
            codigo = 1
    return codigo


def comando_verify(indices):
    codigo = 0
    total = 0
    for indice in indices:
        base = Path(indice).resolve().parent
        for n, linea in enumerate(Path(indice).read_text(encoding="utf-8").splitlines(), 1):
            if not linea.lstrip().startswith("|"):
                continue
            hashes = RE_HASH.findall(linea)
            enlaces = [e for e in RE_ENLACE.findall(linea) if not e.startswith("http")]
            if len(hashes) != 1 or not enlaces:
                continue
            esperado = hashes[0].lower()
            ruta = (base / enlaces[0]).resolve()
            total += 1
            if not ruta.is_file():
                print(f"FALTA  {indice}:{n}  {enlaces[0]}")
                codigo = 1
            elif sha256(ruta) == esperado:
                print(f"OK     {indice}:{n}  {enlaces[0]}")
            else:
                print(f"FALLA  {indice}:{n}  {enlaces[0]}  (hash distinto)")
                codigo = 1
    print(f"\n{total} filas revisadas.")
    return codigo


def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ("hash", "verify"):
        print(__doc__)
        return 2
    if sys.argv[1] == "hash":
        return comando_hash(sys.argv[2:])
    return comando_verify(sys.argv[2:])


if __name__ == "__main__":
    sys.exit(main())
