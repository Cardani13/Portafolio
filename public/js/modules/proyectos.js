// Lista de proyectos y ficha con el detalle del seleccionado.
import { $, crear } from './utilidades.js';

const MEDALLAS = {
  regional: 'Medalla regional',
  nacional: 'Medalla nacional',
  nasa: 'Medalla NASA Space Apps',
  techweek: 'Medalla TechWeek',
  personal: 'Proyecto personal',
};

function crearBotonLista(proyecto) {
  return crear('button', { type: 'button', clase: 'lista__item', 'data-id': proyecto.id, 'aria-pressed': 'false' },
    crear('img', { clase: 'pixel', src: `/assets/img/iconos/${proyecto.icono}.png`, alt: '', width: 32, height: 32 }),
    crear('span', { texto: proyecto.nombre }),
  );
}

function crearFicha(p) {
  const cabecera = crear('div', { clase: 'ficha__cabecera' },
    crear('div', { clase: 'ficha__icono' },
      crear('img', { clase: 'pixel', src: `/assets/img/iconos/${p.icono}.png`, alt: '', width: 96, height: 96 })),
    crear('h3', { clase: 'titulo-l', texto: p.nombre }),
  );

  // Una sola línea con el evento, la medalla y mi rol; debajo, las tecnologías sin título
  const contexto = crear('p', { clase: 'ficha__contexto' },
    p.medalla && crear('img', { clase: 'pixel', src: `/assets/img/medallas/medalla-${p.medalla}.png`, alt: MEDALLAS[p.medalla] || '', width: 24, height: 24 }),
    crear('span', { texto: p.aplicacion }),
    p.rol && crear('span', { clase: 'ficha__rol', texto: `Rol: ${p.rol}` }));

  const datos = crear('ul', { clase: 'chips', 'aria-label': 'Tecnologías' }, ...p.tecnologias.map((t) => crear('li', { texto: t })));

  // "Abrir app" es el único botón de acento; si no hay enlace, el botón no aparece
  const botones = crear('div', { clase: 'ficha__botones' },
    p.app && crear('a', { clase: 'boton', href: p.app, rel: 'noopener', target: '_blank', 'aria-label': `Abrir la app de ${p.nombre} (pestaña nueva)` }, 'Abrir app'),
    p.codigo && crear('a', { clase: 'boton boton--secundario', href: p.codigo, rel: 'noopener', target: '_blank', 'aria-label': `Ver el código de ${p.nombre} en GitHub (pestaña nueva)` }, 'Ver código'),
  );

  const info = crear('div', { clase: 'ficha__info' },
    contexto, crear('p', { clase: 'ficha__descripcion', texto: p.descripcion }), datos, botones);

  // La captura solo se muestra si existe
  const captura = p.captura && crear('figure', { clase: 'ficha__captura borde-pixel' },
    crear('img', { src: p.captura, alt: `Captura de ${p.nombre}`, loading: 'lazy' }));

  // Columna derecha: captura y, debajo, la navegación entre proyectos (se mueve aquí en ver())
  const lado = crear('div', { clase: 'ficha__lado' }, captura, crear('div', { clase: 'ficha__hueco-pie' }));
  return [cabecera, crear('div', { clase: 'ficha__columnas' }, info, lado)];
}

export function iniciarProyectos(proyectos) {
  const lista = $('lista-proyectos');
  const ficha = $('ficha');
  const franja = $('franja');
  const pie = document.querySelector('.ficha__pie');
  let actual = 0;

  lista.append(...proyectos.map(crearBotonLista));

  function ver(indice, { enfocar = false } = {}) {
    actual = (indice + proyectos.length) % proyectos.length;
    const p = proyectos[actual];

    ficha.replaceChildren(...crearFicha(p));
    ficha.querySelector('.ficha__hueco-pie').append(pie);
    ficha.classList.remove('entra');
    void ficha.offsetWidth;
    ficha.classList.add('entra');

    lista.querySelectorAll('.lista__item').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === p.id)));
    franja.style.backgroundPosition = `calc(50% + ${p.paneo}px) -380px`;
    if (enfocar) lista.querySelector(`[data-id="${p.id}"]`).focus();
  }

  lista.addEventListener('click', (e) => {
    const boton = e.target.closest('.lista__item');
    if (boton) ver(proyectos.findIndex((p) => p.id === boton.dataset.id));
  });
  $('btn-anterior').addEventListener('click', () => ver(actual - 1));
  $('btn-siguiente').addEventListener('click', () => ver(actual + 1));

  // Flechas ← → cuando la sección de proyectos está en pantalla
  const seccion = $('proyectos');
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 }).observe(seccion);
  document.addEventListener('keydown', (e) => {
    if (!visible || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); ver(actual + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ver(actual - 1); }
  });

  // Todas las fichas miden lo mismo: se toma la altura del proyecto más largo
  function igualarAltura() {
    ficha.style.minHeight = '';
    let mayor = 0;
    for (const p of proyectos) {
      ficha.replaceChildren(...crearFicha(p));
      ficha.querySelector('.ficha__hueco-pie').append(pie);
      mayor = Math.max(mayor, ficha.offsetHeight);
    }
    ficha.style.minHeight = `${mayor}px`;
    ver(actual);
  }
  let espera;
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(igualarAltura, 150); });

  ver(0);
  igualarAltura();
  // Las capturas cargan después: se vuelve a medir cuando terminan
  addEventListener('load', igualarAltura);

  // Permite a otros módulos abrir un proyecto por id
  return {
    ver: (id) => ver(proyectos.findIndex((p) => p.id === id)),
  };
}
