// Cambio entre tema oscuro y claro. Se recuerda en localStorage.
import { $ } from './utilidades.js';

const raiz = document.documentElement;

function aplicar(tema, animar) {
  raiz.dataset.tema = tema;
  const claro = tema === 'claro';
  $('txt-tema').textContent = claro ? 'Modo oscuro' : 'Modo claro';
  $('sello').src = `/assets/img/sello/sello-${tema}.png`;
  document.querySelector('meta[name="theme-color"]').content = claro ? '#dfe3f5' : '#1a1625';

  if (animar) {
    const sello = $('sello').parentElement;
    sello.classList.remove('eclipse');
    void sello.offsetWidth; // reinicia la animación
    sello.classList.add('eclipse');
  }
}

export function iniciarTema() {
  aplicar(raiz.dataset.tema === 'claro' ? 'claro' : 'oscuro', false);

  $('btn-tema').addEventListener('click', () => {
    const nuevo = raiz.dataset.tema === 'claro' ? 'oscuro' : 'claro';
    aplicar(nuevo, true);
    try { localStorage.setItem('tema', nuevo); } catch (e) { /* modo privado */ }
  });
}
