// Funciones pequeñas que usan varios módulos.

export const $ = (id) => document.getElementById(id);

export const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Redondea a la rejilla de 4 px del pixel art
export const aRejilla = (valor) => Math.round(valor / 4) * 4;

// Crea un elemento con atributos y contenido: crear('a', { href: '#' }, 'texto')
export function crear(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (clave === 'clase') el.className = valor;
    else if (clave === 'texto') el.textContent = valor;
    else el.setAttribute(clave, valor === true ? '' : valor);
  }
  el.append(...hijos.filter(Boolean));
  return el;
}
