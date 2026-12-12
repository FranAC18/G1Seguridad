async function verificarYConsumirCodigo(usuario, codigo) {
  const token = String(codigo || '').trim();
  if (!/^\d{6}$/.test(token)) {
    return { ok: false, motivo: 'formato' };
  }

  if (!usuario.totp_secreto_cifrado) {
    return { ok: false, motivo: 'sin_secreto' };
  }

  let secreto;
  try {
    secreto = descifrarSecreto(usuario.totp_secreto_cifrado);
  } catch (_err) {
    return { ok: false, motivo: 'secreto_invalido' };
  }

  let resultado;
  try {
    resultado = await verify({
      secret: secreto,
      token,
      window: config.totp.ventana,
      period: config.totp.period,
    });
  } catch (_err) {
    return { ok: false, motivo: 'invalido' };
  }
