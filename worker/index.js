// Worker de Cloudflare: sirve el sitio estático de /public y atiende la API del formulario.
import { contacto } from './routes/contacto.js';
import { json } from './lib/respuesta.js';

const RUTAS = {
  '/api/contacto': contacto,
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const ruta = RUTAS[pathname];

    if (ruta) return ruta(request, env);
    if (pathname.startsWith('/api/')) return json({ ok: false, error: 'no-existe' }, 404);

    // Todo lo demás son archivos estáticos (incluye la página 404)
    return env.ASSETS.fetch(request);
  },
};
