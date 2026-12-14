const CLAVE_SESION = "usuarioActivo";

function obtenerUsuario() {
  return sessionStorage.getItem(CLAVE_SESION);
}

function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  sessionStorage.removeItem("usuarioCorreo");
  window.location.href = "index.html";
}

async function actualizarContador() {
  const contador = document.getElementById("contador-carrito");
  if (!contador || typeof obtenerCarrito !== "function") return;

  try {
    const items = await obtenerCarrito(obtenerClaveCarrito());
    const piezas = items.reduce((suma, item) => suma + item.cantidad, 0);
    contador.textContent = piezas;
    contador.hidden = piezas === 0;
  } catch (error) {
    console.error(error);
  }
}

function construirMenu() {
  const menu = document.getElementById("menu");
  if (!menu) return;

  const usuario = obtenerUsuario();

  let html = `
    <a href="index.html">Inicio</a>
    <a href="inventario.html">Inventario</a>
    <a href="contacto.html">Contacto</a>
    <a href="carrito.html">Carrito <span class="contador" id="contador-carrito" hidden>0</span></a>
  `;

  if (usuario) {
    html += `
      <span class="menu__usuario">Hola, ${usuario}</span>
      <a href="#" id="cerrar-sesion">Cerrar sesión</a>
    `;
  } else {
    html += `
      <a href="login.html">Iniciar sesión</a>
      <a href="registro.html">Registrarse</a>
    `;
  }

  menu.innerHTML = html;

  const botonSalir = document.getElementById("cerrar-sesion");
  if (botonSalir) {
    botonSalir.addEventListener("click", (e) => {
      e.preventDefault();
      cerrarSesion();
    });
  }

  actualizarContador();
}

window.addEventListener("carrito-cambio", actualizarContador);

construirMenu();