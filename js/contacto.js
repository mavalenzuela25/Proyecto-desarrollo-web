const formulario = document.getElementById("form-contacto");
const campoMensaje = document.getElementById("mensaje");
const infoProducto = document.getElementById("producto-info");
const avisoError = document.getElementById("aviso-error");
const avisoOk = document.getElementById("aviso-ok");

// Si llegamos desde "Contactar" de un producto, prellenamos el mensaje
async function prellenarMensaje() {
  const idProducto = new URLSearchParams(window.location.search).get("producto");
  if (!idProducto) return;

  try {
    const respuesta = await fetch("data/productos.json");
    const productos = await respuesta.json();
    const producto = productos.find((p) => p.id === Number(idProducto));

    if (producto) {
      infoProducto.textContent = `Producto: ${producto.nombre}`;
      campoMensaje.value = `Hola, me interesa recibir más información sobre el ${producto.nombre}. ¿Me pueden compartir disponibilidad y precio?`;
    }
  } catch (error) {
    console.error(error);
  }
}

function mostrarError(texto) {
  avisoOk.hidden = true;
  avisoError.textContent = texto;
  avisoError.hidden = false;
}

formulario.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();
  const telefono = document.getElementById("telefono").value.trim();
  const direccion = document.getElementById("direccion").value.trim();
  const mensaje = campoMensaje.value.trim();

  if (!nombre || !correo || !telefono || !direccion || !mensaje) {
    mostrarError("Completa todos los campos.");
    return;
  }

  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  if (!correoValido) {
    mostrarError("Escribe un correo válido, por ejemplo nombre@correo.com.");
    return;
  }

  const telefonoValido = /^\d{10}$/.test(telefono.replace(/[\s-]/g, ""));
  if (!telefonoValido) {
    mostrarError("El teléfono debe tener 10 dígitos.");
    return;
  }

  avisoError.hidden = true;
  avisoOk.hidden = false;
  formulario.reset();
  prellenarMensaje();
});

prellenarMensaje();
