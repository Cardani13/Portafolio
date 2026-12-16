# Portafolio · cardani.dev

Portafolio de Carlos Daniel Rodríguez Cano. Sitio estático en HTML, CSS y JavaScript puro, con un Worker de Cloudflare para el formulario de contacto.

## Estructura

```
Portafolio/
├─ public/                     todo lo que se sirve tal cual
│  ├─ index.html               página principal
│  ├─ 404.html                 la habitación secreta
│  ├─ _headers                 cabeceras de seguridad y caché
│  ├─ robots.txt · sitemap.xml
│  ├─ assets/img/
│  │  ├─ escena/               capas de la portada, tramados y andamio
│  │  ├─ iconos/               iconos de 16 × 16 de cada proyecto
│  │  ├─ medallas/             medallas de "Dónde se aplicó"
│  │  ├─ sello/                el sello de la luna con el 13
│  │  └─ extra/                la habitación de la página 404
│  ├─ css/
│  │  ├─ main.css              importa todo en orden
│  │  ├─ tokens.css            colores, letras y medidas (la paleta vive aquí)
│  │  ├─ base.css              reglas generales
│  │  ├─ componentes/          botones, chips, navegación
│  │  └─ secciones/            portada, proyectos, sobre mí, contacto, pie, 404
│  ├─ js/
│  │  ├─ main.js               arranca cada módulo
│  │  ├─ tema-inicial.js       aplica el tema guardado antes de pintar
│  │  └─ modules/              tema, parallax, farol, navegación, proyectos, ciudad, contacto
│  └─ data/proyectos.json      los proyectos que se muestran
├─ worker/                     API del formulario (Cloudflare Worker)
│  ├─ index.js                 rutas
│  ├─ routes/contacto.js       POST /api/contacto
│  └─ lib/                     validar, turnstile, resend, respuesta
├─ wrangler.jsonc              configuración de Cloudflare
├─ .dev.vars.example           variables para probar en local
└─ package.json
```

## Tareas comunes

**Agregar o editar un proyecto.** Edita `public/data/proyectos.json`: copia un bloque y cambia sus datos. Si falta `app`, `codigo` o `captura`, su botón o recuadro no aparece.

**Agregar una captura.** Guarda la imagen en `public/assets/img/capturas/` (PNG o WebP, unos 1280 px de ancho) y pon su ruta en `captura`, por ejemplo `"/assets/img/capturas/sigriv.webp"`.

**Cambiar colores.** Solo en `public/css/tokens.css`.

## Probar en tu computadora

Necesitas Node.js 20 o más nuevo.

```bash
npm install
cp .dev.vars.example .dev.vars   # y pon tus valores; este archivo no se sube
npm run dev
```

Abre http://localhost:8787. El formulario usa en local la clave de prueba de Turnstile, que siempre aprueba.

## Publicar en Cloudflare

1. En Cloudflare: **Workers y Pages → Crear → Importar un repositorio** y elige este repo. Cloudflare lee `wrangler.jsonc` y publica en cada push a `main`.
2. **Turnstile → Agregar widget** para `cardani.dev`. Copia la clave del sitio en `data-sitekey` de `public/index.html` (es pública) y guarda la clave secreta como secreto.
3. Carga los secretos (no van en el repo):
   ```bash
   npx wrangler secret put TURNSTILE_SECRET
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put CONTACT_TO
   ```
4. En el Worker → **Configuración → Dominios**, agrega `cardani.dev` y `www.cardani.dev`.
5. En la zona de cardani.dev → **Reglas → Redirect Rules**, redirige `www.cardani.dev/*` a `https://cardani.dev/${1}` con 301.

## Correo

- Cloudflare **Email Routing** recibe `contacto@cardani.dev` y `carlos.rodriguez@cardani.dev` y las reenvía a la bandeja privada.
- **Resend** envía: el Worker usa su API para el formulario y Gmail usa su SMTP (`smtp.resend.com`, puerto 465, usuario `resend`) para "Enviar como".
- DNS: SPF de Email Routing en la raíz, registros de Resend en `send.cardani.dev` y `resend._domainkey`, y DMARC en `_dmarc`.

## Créditos

Todo el pixel art es original. Letras de Google Fonts: Jersey 15, Jacquard 24, Fira Sans y Fira Code.
