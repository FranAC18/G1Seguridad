function generarHashContrasena(contrasenaPlana) {
  const valor = String(contrasenaPlana ?? '');
  const bytes = bytesDe(valor);

  if (bytes === 0) {
    return Promise.reject(new Error('La contrasena no puede estar vacia'));
  }
  if (bytes > LONGITUD_MAXIMA) {
    return Promise.reject(
      new Error(`La contrasena no puede superar ${LONGITUD_MAXIMA} bytes`)
    );
  }

  return bcrypt.hash(valor, COSTO_OBJETIVO);
}

async function verificarContrasena(contrasenaPlana, hashAlmacenado) {
  const valor = String(contrasenaPlana ?? '');
  const hash = String(hashAlmacenado ?? '');

  if (/^\$2[aby]\$/.test(hash)) {
    try {
      return await bcrypt.compare(valor, hash);
    } catch (_err) {
      return false;
    }
  }

  // Compatibilidad con la linea base v0.1 (SHA-1 sin sal, 40 hex).
  if (/^[0-9a-f]{40}$/i.test(hash)) {
    const calculado = crypto.createHash('sha1').update(valor, 'utf8').digest();
    const almacenado = Buffer.from(hash, 'hex');
    if (almacenado.length !== calculado.length) return false;
    return crypto.timingSafeEqual(calculado, almacenado);
  }

  return false;
}
