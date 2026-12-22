// Lista de proyectos y ficha con el detalle del seleccionado.
import { $, crear, sinMovimiento } from './utilidades.js';
import { t, local, alCambiarIdioma } from './idioma.js';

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
    p.medalla && crear('img', { clase: 'pixel', src: `/assets/img/medallas/medalla-${p.medalla}.png`, alt: t(`medalla.${p.medalla}`), width: 24, height: 24 }),
    crear('span', { texto: local(p, 'aplicacion') }),
    p.rol && crear('span', { clase: 'ficha__rol', texto: t('proyectos.rol', local(p, 'rol')) }));

  const datos = crear('ul', { clase: 'chips', 'aria-label': t('proyectos.tecnologias') }, ...p.tecnologias.map((t) => crear('li', { texto: t })));

  // "Abrir app" es el único botón de acento; si no hay enlace, el botón no aparece
  const botones = crear('div', { clase: 'ficha__botones' },
    p.app && crear('a', { clase: 'boton', href: p.app, rel: 'noopener', target: '_blank', 'aria-label': t('proyectos.abrirAppAria', p.nombre) }, t('proyectos.abrirApp')),
    p.codigo && crear('a', { clase: 'boton boton--secundario', href: p.codigo, rel: 'noopener', target: '_blank', 'aria-label': t('proyectos.verCodigoAria', p.nombre) }, t('proyectos.verCodigo')),
    // Si el código no es público, un aviso explica por qué en lugar del botón
    !p.codigo && p.avisoCodigo && crear('p', { clase: 'ficha__aviso', texto: local(p, 'avisoCodigo') }),
  );

  const info = crear('div', { clase: 'ficha__info' },
    contexto, crear('p', { clase: 'ficha__descripcion', texto: local(p, 'descripcion') }), datos, botones);

  // La captura solo se muestra si existe
  const captura = p.captura && crear('figure', { clase: 'ficha__captura borde-pixel' },
    crear('img', { src: p.captura, alt: t('proyectos.captura', p.nombre), loading: 'lazy' }));

  // Columna derecha: captura y, debajo, la navegación entre proyectos (se mueve aquí en ver())
  const lado = crear('div', { clase: 'ficha__lado' }, captura, crear('div', { clase: 'ficha__hueco-pie' }));
  return [cabecera, crear('div', { clase: 'ficha__columnas' }, info, lado)];
}

export function iniciarProyectos(proyectos) {
  const lista = $('lista-proyectos');
  const ficha = $('ficha');
  const franja = $('franja');
  const contador = $('contador-proyectos');
  const tarjeta = document.querySelector('.ficha');
  const cuerpo = document.querySelector('.ficha__cuerpo');
  const pie = document.querySelector('.ficha__pie');
  // En celular la navegación es una barra pegada abajo de la ficha; en escritorio vive bajo la captura
  const movil = matchMedia('(max-width: 760px)');
  let actual = 0;

  lista.append(...proyectos.map(crearBotonLista));

  function pintar(p) {
    ficha.replaceChildren(...crearFicha(p));
    if (movil.matches) cuerpo.append(pie);
    else ficha.querySelector('.ficha__hueco-pie').append(pie);
  }

  // En celular, tras cambiar de proyecto, se acomoda la vista para que la descripción se lea completa
  function acomodarVista() {
    const limite = innerHeight - pie.offsetHeight - 12;
    const descripcion = ficha.querySelector('.ficha__descripcion').getBoundingClientRect();
    const arriba = lista.getBoundingClientRect().top;
    if (arriba >= 0 && descripcion.bottom <= limite) return;
    // Si caben la lista y la descripción juntas, se muestra desde la lista; si no, desde la ficha
    const destino = descripcion.bottom - arriba + 12 <= limite ? lista : tarjeta;
    const y = destino.getBoundingClientRect().top + scrollY - 12;
    scrollTo({ top: y, behavior: sinMovimiento() ? 'auto' : 'smooth' });
  }

  function ver(indice, { enfocar = false, desplazar = false } = {}) {
    actual = (indice + proyectos.length) % proyectos.length;
    const p = proyectos[actual];

    pintar(p);
    ficha.classList.remove('entra');
    void ficha.offsetWidth;
    ficha.classList.add('entra');
    contador.textContent = `${actual + 1} / ${proyectos.length}`;

    lista.querySelectorAll('.lista__item').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === p.id)));
    franja.style.backgroundPosition = `calc(50% + ${p.paneo}px) -380px`;

    // La lista en celular es una fila deslizable: el proyecto activo queda centrado en ella
    const activo = lista.querySelector(`[data-id="${p.id}"]`);
    if (lista.scrollWidth > lista.clientWidth) {
      // Sin animación: Chrome cancela un desplazamiento suave si empieza otro a la vez
      lista.scrollLeft = activo.offsetLeft - (lista.clientWidth - activo.offsetWidth) / 2;
    }
    if (desplazar && movil.matches) acomodarVista();
    if (enfocar) activo.focus();
  }

  lista.addEventListener('click', (e) => {
    const boton = e.target.closest('.lista__item');
    if (boton) ver(proyectos.findIndex((p) => p.id === boton.dataset.id), { desplazar: true });
  });
  $('btn-anterior').addEventListener('click', () => ver(actual - 1, { desplazar: true }));
  $('btn-siguiente').addEventListener('click', () => ver(actual + 1, { desplazar: true }));

  // Deslizar el dedo a los lados sobre la ficha cambia de proyecto
  let toque = null;
  tarjeta.addEventListener('touchstart', (e) => {
    toque = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  tarjeta.addEventListener('touchend', (e) => {
    if (!toque) return;
    const dx = e.changedTouches[0].clientX - toque.x;
    const dy = e.changedTouches[0].clientY - toque.y;
    toque = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) ver(actual + (dx < 0 ? 1 : -1), { desplazar: true });
  }, { passive: true });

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

  // En escritorio todas las fichas miden lo mismo: se toma la altura del proyecto más largo.
  // En celular cada ficha mide lo suyo, para no dejar huecos en los proyectos cortos.
  function igualarAltura() {
    ficha.style.minHeight = '';
    if (!movil.matches) {
      let mayor = 0;
      for (const p of proyectos) {
        pintar(p);
        mayor = Math.max(mayor, ficha.offsetHeight);
      }
      ficha.style.minHeight = `${mayor}px`;
    }
    ver(actual);
  }
  // En celular la barra del navegador cambia el alto al desplazarse: solo se vuelve a medir si cambia el ancho
  let espera;
  let ancho = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === ancho) return;
    ancho = innerWidth;
    clearTimeout(espera);
    espera = setTimeout(igualarAltura, 150);
  });

  // Al cambiar de idioma los textos cambian de largo: se vuelve a pintar y a medir
  alCambiarIdioma(igualarAltura);

  ver(0);
  igualarAltura();
  // Las capturas cargan después: se vuelve a medir cuando terminan
  addEventListener('load', igualarAltura);

  // Permite a otros módulos abrir un proyecto por id
  return {
    ver: (id) => ver(proyectos.findIndex((p) => p.id === id)),
  };
}
