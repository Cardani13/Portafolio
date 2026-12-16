// Se carga en <head> antes de pintar: aplica el tema guardado para que no parpadee.
try {
  const guardado = localStorage.getItem('tema');
  if (guardado === 'claro' || guardado === 'oscuro') document.documentElement.dataset.tema = guardado;
} catch (e) { /* sin localStorage: se queda el oscuro */ }
