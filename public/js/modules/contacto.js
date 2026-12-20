// Sección de contacto: animación de la carta, botón de copiar y envío del formulario.
import { $ } from './utilidades.js';
import { t } from './idioma.js';

// Clave del texto para cada error que devuelve /api/contacto
const MENSAJES_ERROR = {
  campos: 'contacto.errorCampos',
  turnstile: 'contacto.errorTurnstile',
  envio: 'contacto.errorEnvio',
};

function abrirCartaAlLlegar() {
  const seccion = $('contacto');
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    $('carta').classList.add('abierta');
    seccion.classList.add('visible');
    obs.disconnect();
  }, { threshold: 0.25 }).observe(seccion);
}

function botonCopiar() {
  $('btn-copiar').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('correo').textContent.trim());
      $('aviso-copiar').textContent = t('contacto.copiado');
    } catch {
      $('aviso-copiar').textContent = t('contacto.copiaManual');
    }
    setTimeout(() => { $('aviso-copiar').textContent = ''; }, 2400);
  });
}

function validar(form) {
  let valido = true;
  for (const campo of form.querySelectorAll('input[required], textarea[required]')) {
    const ok = campo.checkValidity();
    campo.setAttribute('aria-invalid', String(!ok));
    if (!ok && valido) { campo.focus(); valido = false; }
  }
  return valido;
}

function formulario() {
  const form = $('formulario');
  const estado = $('estado-formulario');
  const enviar = $('btn-enviar');

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    estado.className = 'formulario__estado';
    if (!validar(form)) { estado.textContent = t(MENSAJES_ERROR.campos); estado.classList.add('error'); return; }

    enviar.disabled = true;
    estado.textContent = t('contacto.enviando');

    try {
      const respuesta = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok || !datos.ok) throw new Error(datos.error || 'envio');

      form.reset();
      estado.textContent = t('contacto.enviado');
      estado.classList.add('ok');
    } catch (error) {
      estado.textContent = t(MENSAJES_ERROR[error.message] || MENSAJES_ERROR.envio);
      estado.classList.add('error');
    } finally {
      enviar.disabled = false;
      window.turnstile?.reset();
    }
  });
}

export function iniciarContacto() {
  abrirCartaAlLlegar();
  botonCopiar();
  formulario();
}
