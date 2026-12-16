// Comprueba con Cloudflare que el formulario lo llenó una persona.
// https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
const URL_VERIFICAR = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verificarTurnstile(token, request, env) {
  if (!token || !env.TURNSTILE_SECRET) return false;

  const cuerpo = new FormData();
  cuerpo.append('secret', env.TURNSTILE_SECRET);
  cuerpo.append('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) cuerpo.append('remoteip', ip);

  try {
    const respuesta = await fetch(URL_VERIFICAR, { method: 'POST', body: cuerpo });
    const resultado = await respuesta.json();
    return resultado.success === true;
  } catch {
    return false;
  }
}
