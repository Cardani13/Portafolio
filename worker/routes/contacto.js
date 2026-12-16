// POST /api/contacto: valida el mensaje, comprueba Turnstile y lo envía por correo con Resend.
import { json } from '../lib/respuesta.js';
import { validarMensaje } from '../lib/validar.js';
import { verificarTurnstile } from '../lib/turnstile.js';
import { enviarCorreo } from '../lib/resend.js';

export async function contacto(request, env) {
  if (request.method !== 'POST') {
    return json({ ok: false, error: 'metodo' }, 405, { Allow: 'POST' });
  }

  // Solo se aceptan envíos desde el propio sitio
  const origen = request.headers.get('Origin');
  if (origen && new URL(origen).host !== new URL(request.url).host) {
    return json({ ok: false, error: 'origen' }, 403);
  }

  let datos;
  try {
    datos = await request.json();
  } catch {
    return json({ ok: false, error: 'campos' }, 400);
  }

  // Campo trampa lleno: es un bot. Se responde "ok" para no darle pistas.
  if (datos.sitio) return json({ ok: true });

  const mensaje = validarMensaje(datos);
  if (!mensaje) return json({ ok: false, error: 'campos' }, 400);

  const humano = await verificarTurnstile(datos['cf-turnstile-response'], request, env);
  if (!humano) return json({ ok: false, error: 'turnstile' }, 400);

  const enviado = await enviarCorreo(mensaje, env);
  if (!enviado) return json({ ok: false, error: 'envio' }, 502);

  return json({ ok: true });
}
