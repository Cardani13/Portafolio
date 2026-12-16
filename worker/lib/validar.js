// Revisa los campos del formulario. Devuelve el mensaje limpio, o null si algo no cumple.
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

export function validarMensaje(datos) {
  const nombre = texto(datos.nombre).replace(/[\r\n]+/g, ' ');
  const correo = texto(datos.correo);
  const mensaje = texto(datos.mensaje);

  if (nombre.length < 2 || nombre.length > 80) return null;
  if (correo.length > 120 || !CORREO.test(correo)) return null;
  if (mensaje.length < 10 || mensaje.length > 2000) return null;

  return { nombre, correo, mensaje };
}
