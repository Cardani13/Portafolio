// Parallax de la portada: las capas se mueven en saltos de 4 px al mover el cursor.
import { $, sinMovimiento } from './utilidades.js';

// Cuánto se mueve cada capa (más adelante, más se mueve)
const VELOCIDAD = { lejos: -1, medio: -2, frente: -4 };

export function iniciarParallax() {
  const portada = $('portada');
  const capas = portada.querySelectorAll('[data-capa]');

  portada.addEventListener('mousemove', (evento) => {
    if (sinMovimiento()) return;
    const caja = portada.getBoundingClientRect();
    const paso = Math.round(((evento.clientX - caja.left) / caja.width - 0.5) * 8) / 4;
    capas.forEach((capa) => {
      const desplazamiento = Math.round(paso * VELOCIDAD[capa.dataset.capa]) * 4;
      capa.style.transition = 'transform .24s steps(4)';
      capa.style.transform = `translateX(${desplazamiento}px)`;
    });
  });
}
