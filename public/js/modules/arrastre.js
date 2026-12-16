// Estrellas que se arrastran en cadena: cada línea es una liga que intenta conservar su largo,
// así la cadena se tuerce y se queda atrás como si flotara en el agua; al soltar, todo regresa a su lugar.
import { sinMovimiento } from './utilidades.js';

const LIGA = 0.12;         // qué tan rígida es la liga que conserva el largo de cada línea
const CASA = 0.012;        // qué tanto jala cada estrella de regreso a su lugar
const FRICCION = 0.9;      // resistencia del "agua": más alto = más se mece
const UMBRAL = 5;          // px que hay que mover para que cuente como arrastre y no como clic

export function hacerArrastrables(lienzo) {
  const lineas = [...lienzo.querySelectorAll('.constelacion__linea')];
  const estrellas = [...lienzo.querySelectorAll('.estrella')].map((el) => ({
    el, n: el.dataset.nombre, x: +el.dataset.x, y: +el.dataset.y, dx: 0, dy: 0, vx: 0, vy: 0, vecinas: [],
  }));
  const porNombre = new Map(estrellas.map((s) => [s.n, s]));
  for (const l of lineas) {
    const a = porNombre.get(l.dataset.a), b = porNombre.get(l.dataset.b);
    a.vecinas.push(b); b.vecinas.push(a);
  }

  let sujeta = null, animando = false, grupo = [], ligasGrupo = [];

  const aLienzo = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(lienzo.getScreenCTM().inverse());

  // Largo original de cada línea: la liga intenta conservarlo, por eso la cadena se dobla en vez de estirarse
  const ligas = lineas.map((el) => {
    const a = porNombre.get(el.dataset.a), b = porNombre.get(el.dataset.b);
    return { el, a, b, largo: Math.hypot(a.x - b.x, a.y - b.y) };
  });

  // Solo se simula la constelación de la estrella tomada: las demás no se mueven
  function constelacion(inicial) {
    const vistas = new Set([inicial]);
    for (const s of vistas) for (const v of s.vecinas) vistas.add(v);
    return [...vistas];
  }

  function pintar() {
    for (const s of grupo) s.el.setAttribute('transform', `translate(${s.dx.toFixed(1)} ${s.dy.toFixed(1)})`);
    for (const { el, a, b } of ligasGrupo) {
      el.setAttribute('x1', (a.x + a.dx).toFixed(1)); el.setAttribute('y1', (a.y + a.dy).toFixed(1));
      el.setAttribute('x2', (b.x + b.dx).toFixed(1)); el.setAttribute('y2', (b.y + b.dy).toFixed(1));
    }
  }

  function paso() {
    for (const s of grupo) { s.fx = -s.dx * CASA; s.fy = -s.dy * CASA; }
    for (const { a, b, largo } of ligasGrupo) {
      const ex = (b.x + b.dx) - (a.x + a.dx), ey = (b.y + b.dy) - (a.y + a.dy);
      const d = Math.hypot(ex, ey) || 1;
      const k = ((d - largo) / d) * LIGA;
      a.fx += ex * k; a.fy += ey * k;
      b.fx -= ex * k; b.fy -= ey * k;
    }
    let energia = 0;
    for (const s of grupo) {
      if (s === sujeta) continue;
      s.vx = (s.vx + s.fx) * FRICCION; s.vy = (s.vy + s.fy) * FRICCION;
      s.dx += s.vx; s.dy += s.vy;
      energia += Math.abs(s.dx) + Math.abs(s.dy) + Math.abs(s.vx) + Math.abs(s.vy);
    }
    if (sujeta || energia > 0.5) { pintar(); requestAnimationFrame(paso); return; }
    for (const s of grupo) { s.dx = s.dy = s.vx = s.vy = 0; }
    pintar();
    animando = false;
    lienzo.classList.remove('en-movimiento');
  }
  const arrancar = (s) => {
    if (animando && grupo.includes(s)) return;
    // Si otra constelación aún se está acomodando, se simulan las dos juntas
    grupo = [...new Set([...(animando ? grupo : []), ...constelacion(s)])];
    const enGrupo = new Set(grupo);
    ligasGrupo = ligas.filter((l) => enGrupo.has(l.a));
    lienzo.classList.add('en-movimiento');
    if (animando) return;
    animando = true;
    requestAnimationFrame(paso);
  };

  for (const s of estrellas) {
    let inicio = null;
    s.el.addEventListener('pointerdown', (e) => {
      const p = aLienzo(e);
      inicio = { x: p.x - s.dx, y: p.y - s.dy, cx: e.clientX, cy: e.clientY };
      sujeta = s;
      delete s.el.dataset.arrastrada;
      s.el.setPointerCapture(e.pointerId);
      s.el.classList.add('sujeta');
      if (!sinMovimiento()) arrancar(s);
    });
    s.el.addEventListener('pointermove', (e) => {
      if (!inicio) return;
      if (Math.hypot(e.clientX - inicio.cx, e.clientY - inicio.cy) > UMBRAL) s.el.dataset.arrastrada = '1';
      if (sinMovimiento()) return;
      const p = aLienzo(e);
      s.dx = p.x - inicio.x; s.dy = p.y - inicio.y; s.vx = s.vy = 0;
    });
    const soltar = () => {
      if (!inicio) return;
      inicio = null; sujeta = null;
      s.el.classList.remove('sujeta');
      // El clic llega justo después de soltar; la marca se limpia después
      setTimeout(() => delete s.el.dataset.arrastrada, 0);
    };
    s.el.addEventListener('pointerup', soltar);
    s.el.addEventListener('pointercancel', soltar);
  }
}
