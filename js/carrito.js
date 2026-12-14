const listaCarrito = document.getElementById("carrito-lista");
const totalCarrito = document.getElementById("carrito-total");
const botonComprar = document.getElementById("boton-comprar");
const avisoCompra = document.getElementById("aviso-compra");

const formatoPesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

function precioConDescuento(producto) {
  return producto.descuento > 0
    ? producto.precio * (1 - producto.descuento / 100)
    : producto.precio;
}

async function dibujarCarrito() {
  const respuesta = await fetch("data/productos.json");
  const productos = await respuesta.json();
  const items = await obtenerCarrito(obtenerClaveCarrito());

  listaCarrito.innerHTML = "";
  let total = 0;

  if (items.length === 0) {
    listaCarrito.innerHTML =
      '<p class="sin-resultados">Tu carrito está vacío.</p>';
    totalCarrito.textContent = formatoPesos.format(0);
    botonComprar.disabled = true;
    return;
  }

  botonComprar.disabled = false;

  items.forEach((item) => {
    const producto = productos.find((p) => p.id === item.id);
    if (!producto) return;

    const subtotal = precioConDescuento(producto) * item.cantidad;
    total += subtotal;

    const fila = document.createElement("article");
    fila.className = "carrito-item";
    fila.innerHTML = `
      <div class="carrito-item__imagen">
        <img src="${producto.imagen}" alt="${producto.nombre}"
             onerror="this.style.display='none'">
      </div>
      <div class="carrito-item__info">
        <h3>${producto.nombre}</h3>
        <p>${formatoPesos.format(precioConDescuento(producto))} c/u</p>
        <button type="button" class="enlace-accion" data-quitar="${producto.id}">Quitar</button>
      </div>
      <div class="cantidad">
        <button type="button" data-cantidad="${producto.id}" data-delta="-1">−</button>
        <span>${item.cantidad}</span>
        <button type="button" data-cantidad="${producto.id}" data-delta="1">+</button>
      </div>
      <strong class="carrito-item__subtotal">${formatoPesos.format(subtotal)}</strong>
    `;
    listaCarrito.appendChild(fila);
  });

  totalCarrito.textContent = formatoPesos.format(total);
}

listaCarrito.addEventListener("click", async (e) => {
  const botonCantidad = e.target.closest("[data-cantidad]");
  if (botonCantidad) {
    const id = Number(botonCantidad.dataset.cantidad);
    const delta = Number(botonCantidad.dataset.delta);
    const items = await obtenerCarrito(obtenerClaveCarrito());
    const actual = items.find((i) => i.id === id);
    await cambiarCantidadCarrito(id, actual.cantidad + delta);
    dibujarCarrito();
    return;
  }

  const botonQuitar = e.target.closest("[data-quitar]");
  if (botonQuitar) {
    await cambiarCantidadCarrito(Number(botonQuitar.dataset.quitar), 0);
    dibujarCarrito();
  }
});

botonComprar.addEventListener("click", async () => {
  const correo = sessionStorage.getItem("usuarioCorreo");

  if (!correo) {
    window.location.href = "login.html?desde=carrito";
    return;
  }

  await vaciarCarrito(correo);
  avisoCompra.hidden = false;
  dibujarCarrito();
});

dibujarCarrito();