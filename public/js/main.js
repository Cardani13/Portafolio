// Punto de entrada: arranca cada parte de la página.
import { iniciarIdioma, t } from './modules/idioma.js';
import { iniciarTema } from './modules/tema.js';
import { iniciarParallax } from './modules/parallax.js';
import { iniciarFarol } from './modules/farol.js';
import { iniciarNavegacion } from './modules/navegacion.js';
import { cargarProyectos, cargarTecnologias } from './modules/datos.js';
import { iniciarProyectos } from './modules/proyectos.js';
import { iniciarCiudad } from './modules/ciudad.js';
import { iniciarContacto } from './modules/contacto.js';
import { iniciarCielo } from './modules/cielo.js';
import { iniciarTecnologias } from './modules/tecnologias.js';

iniciarIdioma();
iniciarTema();
iniciarCielo();
iniciarParallax();
iniciarFarol();
iniciarNavegacion();
iniciarContacto();

Promise.all([cargarProyectos(), cargarTecnologias()])
  .then(([datos, tecnologias]) => {
    const proyectos = iniciarProyectos(datos.proyectos);
    iniciarCiudad(datos, proyectos.ver);
    iniciarTecnologias(tecnologias);
  })
  .catch((error) => {
    console.error('No se pudieron cargar los proyectos', error);
    document.getElementById('ficha').textContent = t('proyectos.error');
  });
