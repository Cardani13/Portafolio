// Se carga en <head> antes de pintar: aplica el tema y el idioma guardados para que no parpadeen.
try {
  const guardado = localStorage.getItem('tema');
  if (guardado === 'claro' || guardado === 'oscuro') document.documentElement.dataset.tema = guardado;
} catch (e) { /* sin localStorage: se queda el oscuro */ }

// Idioma: primero ?lang=en o ?lang=es en la dirección, luego el elegido antes y, si no hay, el del navegador
(() => {
  let elegido = new URLSearchParams(location.search).get('lang');
  if (elegido !== 'es' && elegido !== 'en') {
    try { elegido = localStorage.getItem('idioma'); } catch (e) { elegido = null; }
  }
  if (elegido !== 'es' && elegido !== 'en') {
    const delNavegador = (navigator.languages && navigator.languages[0]) || navigator.language || 'es';
    elegido = delNavegador.toLowerCase().startsWith('es') ? 'es' : 'en';
  }
  document.documentElement.lang = elegido;
})();
