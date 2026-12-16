// Fondo vivo detrás de las secciones: estrellas de píxel que titilan y, de vez en cuando,
// una estrella fugaz. En el tema claro son motas de luz que suben despacio.
// Todo va en saltos de 4 px y a 12 cuadros por segundo para respetar el estilo pixel art.
import { sinMovimiento } from './utilidades.js';

const PIXEL = 4;
const FPS = 12;
const DENSIDAD = 1 / 32000;          // estrellas por px² de pantalla (pocas, para no saturar)
const PAUSA_FUGAZ = [10000, 20000];  // ms entre estrellas fugaces

const COLORES = {
  oscuro: { estrella: ['#c9c1d9', '#f2a0bd', '#7fd1c7', '#ffffff'], fugaz: '#ffffff', estela: '#f2a0bd' },
  claro: { estrella: ['#90a5d5', '#a82458', '#ffffff', '#5b3a6e'], fugaz: '#ffffff', estela: '#90a5d5' },
};

const azar = (min, max) => min + Math.random() * (max - min);
const aRejilla = (v) => Math.floor(v / PIXEL) * PIXEL;

export function iniciarCielo() {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'cielo-fondo';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.prepend(lienzo);
  const ctx = lienzo.getContext('2d');

  let estrellas = [];
  let fugaz = null;
  let proximaFugaz = performance.now() + azar(...PAUSA_FUGAZ);
  let ultimo = 0;

  const tema = () => (document.documentElement.dataset.tema === 'claro' ? 'claro' : 'oscuro');

  function preparar() {
    lienzo.width = innerWidth;
    lienzo.height = innerHeight;
    const total = Math.round(innerWidth * innerHeight * DENSIDAD);
    estrellas = Array.from({ length: total }, () => ({
      x: aRejilla(azar(0, innerWidth)),
      y: aRejilla(azar(0, innerHeight)),
      color: Math.floor(azar(0, 4)),
      fase: azar(0, Math.PI * 2),
      velocidad: azar(0.4, 1.4),
      grande: Math.random() < 0.08, // algunas son una cruz de 3 × 3
    }));
  }

  function dibujarEstrella(e, t, paleta) {
    const brillo = (Math.sin(t / 1000 * e.velocidad + e.fase) + 1) / 2;
    // 3 niveles de brillo, como en una paleta limitada
    const nivel = brillo > 0.85 ? 0.7 : brillo > 0.5 ? 0.4 : 0.15;
    ctx.globalAlpha = nivel;
    ctx.fillStyle = paleta.estrella[e.color];
    ctx.fillRect(e.x, e.y, PIXEL, PIXEL);
    if (e.grande && nivel === 0.7) {
      ctx.globalAlpha = 0.3;
      ctx.fillRect(e.x - PIXEL, e.y, PIXEL, PIXEL);
      ctx.fillRect(e.x + PIXEL, e.y, PIXEL, PIXEL);
      ctx.fillRect(e.x, e.y - PIXEL, PIXEL, PIXEL);
      ctx.fillRect(e.x, e.y + PIXEL, PIXEL, PIXEL);
    }
  }

  function nuevaFugaz() {
    const claro = tema() === 'claro';
    return {
      x: aRejilla(azar(innerWidth * 0.2, innerWidth)),
      y: aRejilla(azar(0, innerHeight * (claro ? 1 : 0.5))),
      dx: claro ? 0 : -PIXEL * 3,   // en el claro la mota sube recto
      dy: claro ? -PIXEL : PIXEL * 1.5,
      vida: claro ? 40 : 18,
    };
  }

  function dibujarFugaz(paleta) {
    const largo = tema() === 'claro' ? 3 : 6;
    for (let i = largo; i >= 0; i--) {
      ctx.globalAlpha = i === 0 ? 1 : 0.7 - (i / largo) * 0.6;
      ctx.fillStyle = i === 0 ? paleta.fugaz : paleta.estela;
      ctx.fillRect(aRejilla(fugaz.x - fugaz.dx * i * 0.5), aRejilla(fugaz.y - fugaz.dy * i * 0.5), PIXEL, PIXEL);
    }
    fugaz.x += fugaz.dx;
    fugaz.y += fugaz.dy;
    fugaz.vida -= 1;
    if (fugaz.vida <= 0) fugaz = null;
  }

  function cuadro(t) {
    requestAnimationFrame(cuadro);
    if (t - ultimo < 1000 / FPS || document.hidden) return;
    ultimo = t;

    const paleta = COLORES[tema()];
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    estrellas.forEach((e) => dibujarEstrella(e, t, paleta));

    if (!fugaz && t > proximaFugaz) {
      fugaz = nuevaFugaz();
      proximaFugaz = t + azar(...PAUSA_FUGAZ);
    }
    if (fugaz) dibujarFugaz(paleta);
    ctx.globalAlpha = 1;
  }

  preparar();
  addEventListener('resize', preparar);

  if (sinMovimiento()) {
    // Sin animación: un cielo quieto
    const paleta = COLORES[tema()];
    estrellas.forEach((e) => dibujarEstrella(e, 0, paleta));
    new MutationObserver(() => {
      ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      estrellas.forEach((e) => dibujarEstrella(e, 0, COLORES[tema()]));
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
    return;
  }
  requestAnimationFrame(cuadro);
}
