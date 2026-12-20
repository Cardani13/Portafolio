// Sección Tecnologías: un solo cielo donde cada grupo es una constelación y cada estrella el logo de una tecnología.
// En escritorio usa las posiciones de data/tecnologias.json; en celular las constelaciones se apilan en vertical.
import { $, crear } from './utilidades.js';
import { hacerArrastrables } from './arrastre.js';
import { t, local, alCambiarIdioma } from './idioma.js';

const SVG = 'http://www.w3.org/2000/svg';
const COLUMNA = 300;          // ancho de una columna de constelación
const FILA = 210;             // alto de una fila en escritorio
const MITAD = 20;             // medio lado del recuadro de cada estrella
const celular = matchMedia('(max-width: 760px)');

function svg(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElementNS(SVG, etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) {
    if (clave === 'texto') el.textContent = valor;
    else el.setAttribute(clave, valor);
  }
  el.append(...hijos);
  return el;
}

// Coloca los grupos en filas de 4 columnas (escritorio) o en una sola columna en zigzag (celular)
function acomodar(grupos) {
  if (celular.matches) {
    let y = 0;
    const lugares = grupos.map((g) => {
      const estrellas = g.tecnologias.map((t, i) => ({ ...t, x: [60, 180, 300][i % 3], y: y + 75 + Math.floor(i / 3) * 95 + (i % 3 === 1 ? 20 : 0) }));
      const titulo = { x: 8, y: y + 28 };
      y += 75 + Math.ceil(g.tecnologias.length / 3) * 95 + 10;
      return { g, titulo, estrellas };
    });
    return { ancho: 360, alto: y, lugares };
  }
  let col = 0, fila = 0;
  const lugares = grupos.map((g) => {
    if (col + g.ancho > 4) { col = 0; fila += 1; }
    const dx = col * COLUMNA, dy = fila * FILA + 20;
    col += g.ancho;
    // Estira la forma del grupo para llenar sus columnas sin dejar huecos
    const xs = g.tecnologias.map((t) => t.x), min = Math.min(...xs), max = Math.max(...xs);
    const estirar = max > min ? (g.ancho * COLUMNA - 110) / (max - min) : 1;
    const escala = (1 + estirar) / 2; // mezcla: forma orgánica con algo de estiramiento
    return { g, titulo: { x: dx + 20, y: dy + 12 }, estrellas: g.tecnologias.map((t) => ({ ...t, x: dx + 50 + (t.x - min) * escala, y: t.y + dy + 20 })) };
  });
  return { ancho: COLUMNA * 4, alto: (fila + 1) * FILA + 20, lugares };
}

function dibujar(cielo, grupos) {
  const { ancho, alto, lugares } = acomodar(grupos);
  const fondo = Array.from({ length: Math.round(ancho * alto / 6000) }, (_, i) =>
    svg('rect', { class: i % 3 ? 'polvo' : 'polvo polvo--titila', x: (i * 137.5) % ancho, y: (i * 61.3) % alto, width: 3, height: 3 }));

  const capas = lugares.map(({ g, titulo, estrellas }) => svg('g', {},
    svg('text', { class: 'constelacion__nombre', x: titulo.x, y: titulo.y, texto: local(g, 'nombre') }),
    ...estrellas.slice(1).map((t, i) => svg('line', { class: 'constelacion__linea', 'data-a': estrellas[i].nombre, 'data-b': t.nombre, x1: estrellas[i].x, y1: estrellas[i].y, x2: t.x, y2: t.y })),
    ...estrellas.map((t) => svg('g', { class: 'estrella', 'data-x': t.x, 'data-y': t.y, tabindex: '0', role: 'button', 'aria-label': t.nombre, 'data-nombre': t.nombre },
      svg('rect', { class: 'estrella__base', x: t.x - MITAD, y: t.y - MITAD, width: MITAD * 2, height: MITAD * 2 }),
      svg('image', { href: `/assets/img/logos/${t.logo}.svg`, x: t.x - 14, y: t.y - 14, width: 28, height: 28 }),
      svg('text', { x: t.x, y: t.y + MITAD + 18, texto: t.nombre }))),
  ));

  cielo.replaceChildren(svg('svg', { viewBox: `0 0 ${ancho} ${alto}`, role: 'group', 'aria-label': t('tecnologias.cielo') }, ...fondo, ...capas));
}

export function iniciarTecnologias(datos) {
  const cielo = $('cielo-tecnologias');
  // Tabla desplegable con todas las tecnologías
  const llenarTabla = () => $('lista-tecnologias').replaceChildren(...datos.grupos.flatMap((g) => g.tecnologias.map((tec) =>
    crear('tr', {},
      crear('th', { scope: 'row' }, crear('img', { src: `/assets/img/logos/${tec.logo}.svg`, alt: '', width: 20, height: 20 }), tec.nombre),
      crear('td', { texto: local(g, 'nombre') }),
      crear('td', { texto: local(tec, 'uso') || '' })))));
  const todas = datos.grupos.flatMap((g) => g.tecnologias.map((tec) => ({ ...tec, grupo: g })));
  const detalle = $('detalle-tecnologia');
  let elegida = todas[0].nombre;

  // Recuadro con cómo la he usado; la estrella elegida queda marcada
  function elegir(nombre) {
    const tec = todas.find((x) => x.nombre === nombre);
    if (!tec) return;
    elegida = nombre;
    cielo.querySelectorAll('.estrella').forEach((e) => e.classList.toggle('elegida', e.dataset.nombre === nombre));
    detalle.replaceChildren(
      crear('img', { src: `/assets/img/logos/${tec.logo}.svg`, alt: '', width: 40, height: 40 }),
      crear('div', {},
        crear('p', { clase: 'detalle-tec__nombre' }, crear('span', { texto: tec.nombre }), crear('small', { texto: local(tec.grupo, 'nombre') })),
        crear('p', { clase: 'detalle-tec__uso', texto: local(tec, 'uso') || '' })));
  }

  const pintar = () => { dibujar(cielo, datos.grupos); hacerArrastrables(cielo.querySelector('svg')); elegir(elegida); };
  cielo.addEventListener('click', (e) => { const s = e.target.closest('.estrella'); if (s && !s.dataset.arrastrada) elegir(s.dataset.nombre); });
  cielo.addEventListener('keydown', (e) => {
    const s = e.target.closest('.estrella');
    if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegir(s.dataset.nombre); }
  });
  llenarTabla();
  pintar();
  celular.addEventListener('change', pintar);
  alCambiarIdioma(() => { llenarTabla(); pintar(); });
}
