# Scripts de C4

Solo para el laboratorio local (`127.0.0.1`) con datos ficticios.

| Script | Para qué sirve | Requisitos |
|---|---|---|
| [`sondeo_http.sh`](sondeo_http.sh) | Ensaya `ATA-02`, `ATA-03`, `ATA-04`, `ATA-05` y las pruebas `EXT-01..05` del plan; registra códigos HTTP y cuerpos en una carpeta `sondeo_<etiqueta>_<fecha>/` | `bash`, `curl`, `jq` |
| [`evidencias_sha.py`](evidencias_sha.py) | `hash`: calcula SHA256 y genera la fila del índice. `verify`: revisa los hashes ya anotados en un índice de evidencias | `python3` |

## Uso

```bash
# Con el SGA levantado (bash iniciar.sh), desde una carpeta fuera del repositorio:
bash sondeo_http.sh http://127.0.0.1:3000 v0.1-repo
bash iniciar.sh --reset    # restaurar el seed después

# Evidencias
python3 -I evidencias_sha.py hash ruta/al/archivo.png
python3 -I evidencias_sha.py verify evidencias/README.md
```

## Límites

- `sondeo_http.sh` **no es la evidencia oficial**: para Gate 4 hay que repetir los comandos exactos de C2 (`GRUPO_2_DIAGNOSTICO/04_ataques/`). El script sirve para ensayar y detectar cambios de comportamiento entre `v0.1` y `v0.3`.
- No cubre `ATA-01` (fuerza bruta) ni `ATA-06` (credential stuffing), que dependen de la herramienta de C2; solo compara los mensajes de error del login.
- `ATA-04` solo observa el login sin código TOTP; el enrolamiento depende de cómo lo implemente C3.
- Las sondas que modifican datos intentan restaurarlos, pero los inicios de sesión dejan filas en `sesiones` e `intentos_login`: usa `iniciar.sh --reset` entre ejecuciones.
- El script observa y registra; no decide si algo está mitigado. El veredicto lo redactan las personas de C4 con la evidencia.
