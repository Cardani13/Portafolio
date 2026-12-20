// La ciudad como menú: una ventana encendida en la portada por cada proyecto.
import { $, crear } from './utilidades.js';
import { t, local, alCambiarIdioma } from './idioma.js';

// La escena mide 480 × 180 px de arte y se muestra centrada y pegada abajo
const ANCHO_ARTE = 480;
const ALTO_ARTE = 180;

export function iniciarCiudad(datos, verProyecto) {
  const ciudad = $('ciudad');
  const portada = $('portada');

  const ventanas = datos.proyectos.map((p) => {
    const boton = crear('button', { type: 'button', clase: 'ventana', 'data-nombre': p.nombre, 'aria-label': t('ciudad.ver', p.nombre) });
    alCambiarIdioma(() => boton.setAttribute('aria-label', t('ciudad.ver', p.nombre)));
    boton.addEventListener('click', () => {
      verProyecto(p.id);
      $('proyectos').scrollIntoView();
    });
    return { el: boton, ...p.ventana };
  });

  if (datos.proximamente) {
    const a = datos.proximamente;
    const andamio = crear('img', { clase: 'andamio', src: '/assets/img/escena/andamio.png', alt: '', title: local(a, 'texto') });
    alCambiarIdioma(() => { andamio.title = local(a, 'texto'); });
    ventanas.push({ el: andamio, x: a.x, y: a.y, andamio: true });
  }

  ciudad.append(...ventanas.map((v) => v.el));

  // Coloca cada ventana según la escala actual de la escena (×4, o ×6 en pantallas anchas)
  function colocar() {
    const escala = portada.offsetHeight >= 1080 ? 6 : 4;
    const anchoCiudad = ciudad.offsetWidth;
    const izquierdaArte = anchoCiudad / 2 - (ANCHO_ARTE * escala) / 2;
    const arribaArte = ciudad.offsetHeight - ALTO_ARTE * escala;

    ventanas.forEach((v) => {
      const x = izquierdaArte + v.x * escala;
      const y = arribaArte + v.y * escala;
      v.el.style.left = `${x}px`;
      v.el.style.top = `${y}px`;
      if (v.andamio) { v.el.style.width = `${16 * escala}px`; v.el.style.height = `${24 * escala}px`; }
      // Oculta las que quedan fuera de la pantalla
      v.el.hidden = x < 24 || x > anchoCiudad - 24;
    });
  }

  colocar();
  addEventListener('resize', colocar);
}
