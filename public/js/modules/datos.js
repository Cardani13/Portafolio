// Lee los datos del sitio desde la carpeta data/.
async function leer(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status} en ${ruta}`);
  return respuesta.json();
}

export const cargarProyectos = () => leer('/data/proyectos.json');
export const cargarTecnologias = () => leer('/data/tecnologias.json');
