// Cambio entre español e inglés. El idioma elegido se recuerda en localStorage.
// preferencias-iniciales.js ya puso <html lang> antes de pintar; aquí se cambian los textos.
import es from '../idiomas/es.js';
import en from '../idiomas/en.js';

const TEXTOS = { es, en };
const raiz = document.documentElement;
let actual = raiz.lang === 'en' ? 'en' : 'es';

export const idioma = () => actual;

// Texto de la clave en el idioma actual; si es una función, recibe los datos que faltan (un nombre, un rol…)
export function t(clave, ...datos) {
  const texto = TEXTOS[actual][clave] ?? TEXTOS.es[clave] ?? clave;
  return typeof texto === 'function' ? texto(...datos) : texto;
}

// Campo de un dato de data/*.json en el idioma actual: usa su bloque "en" si existe, si no el español
export const local = (dato, campo) => (actual !== 'es' && dato[actual]?.[campo]) || dato[campo];

// Avisa a los módulos que pintan contenido para que lo vuelvan a dibujar
export const alCambiarIdioma = (funcion) => document.addEventListener('cambio-idioma', funcion);

// Pone los textos marcados con data-t y data-t-attr
export function traducirPagina() {
  raiz.lang = actual;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-t-attr]').forEach((el) => {
    for (const par of el.dataset.tAttr.split(',')) {
      const [atributo, clave] = par.split(':').map((s) => s.trim());
      el.setAttribute(atributo, t(clave));
    }
  });
}

// El widget de Turnstile toma su idioma al dibujarse: si ya está en pantalla se vuelve a dibujar
function idiomaTurnstile() {
  const widget = document.querySelector('.cf-turnstile');
  if (!widget || widget.dataset.language === actual) return;
  widget.dataset.language = actual;
  if (window.turnstile && widget.querySelector('iframe')) {
    window.turnstile.remove(widget);
    window.turnstile.render(widget, { sitekey: widget.dataset.sitekey, theme: widget.dataset.theme, language: actual });
  }
}

export function iniciarIdioma() {
  const boton = document.getElementById('btn-idioma');

  function aplicar() {
    traducirPagina();
    idiomaTurnstile();
    boton.setAttribute('aria-label', t('idioma.cambiar'));
    boton.title = t('idioma.cambiar');
    boton.querySelectorAll('[data-idioma]').forEach((s) => s.classList.toggle('activo', s.dataset.idioma === actual));
  }

  aplicar();
  boton.addEventListener('click', () => {
    actual = actual === 'es' ? 'en' : 'es';
    try { localStorage.setItem('idioma', actual); } catch (e) { /* modo privado */ }
    // Si se llegó con ?lang= en la dirección, se quita para que al recargar mande lo elegido
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) { url.searchParams.delete('lang'); history.replaceState(null, '', url); }
    aplicar();
    document.dispatchEvent(new CustomEvent('cambio-idioma', { detail: actual }));
  });
}
