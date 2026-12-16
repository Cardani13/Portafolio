// Marca en la navegación la sección que se está viendo.
export function iniciarNavegacion() {
  const enlaces = [...document.querySelectorAll('.nav__enlace')];
  const secciones = enlaces.map((a) => document.querySelector(a.getAttribute('href')));

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      enlaces.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${entrada.target.id}`)));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  secciones.forEach((s) => s && observador.observe(s));
}
