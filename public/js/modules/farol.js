// Halo turquesa que sigue al cursor sobre la portada (solo en tema oscuro y con ratón).
import { $, sinMovimiento, aRejilla } from './utilidades.js';

export function iniciarFarol() {
  const portada = $('portada');
  const farol = $('farol');
  if (matchMedia('(pointer: coarse)').matches) return;

  portada.addEventListener('mousemove', (evento) => {
    if (sinMovimiento()) return;
    const caja = portada.getBoundingClientRect();
    farol.classList.add('activo');
    farol.style.transform = `translate(${aRejilla(evento.clientX - caja.left)}px, ${aRejilla(evento.clientY - caja.top)}px)`;
  });
  portada.addEventListener('mouseleave', () => farol.classList.remove('activo'));
}
