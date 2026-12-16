// Envía el mensaje del formulario a tu bandeja con la API de Resend.
// El destino (CONTACT_TO) y la clave (RESEND_API_KEY) viven como secretos en Cloudflare, nunca en el repo.
// https://resend.com/docs/api-reference/emails/send-email
export async function enviarCorreo({ nombre, correo, mensaje }, env) {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return false;

  const respuesta = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: correo,
      subject: `[cardani.dev] ${nombre}`,
      text: `Nombre: ${nombre}\nCorreo: ${correo}\n\n${mensaje}\n\n— Enviado desde el formulario de cardani.dev`,
    }),
  });

  return respuesta.ok;
}
