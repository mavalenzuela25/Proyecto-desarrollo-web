const formatoMXN = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

let productos = [];

const elementos = {
  buscador: document.getElementById("buscador"),
  categoria: document.getElementById("filtro-categoria"),
  orden: document.getElementById("orden-precio"),
  resultados: document.getElementById("resultados"),
  lista: document.getElementById("lista-productos"),
  promos: document.getElementById("lista-promociones"),
  seccionPromos: document.querySelector(".promociones"),
  detalle: document.getElementById("detalle"),
  detalleCuerpo: document.getElementById("detalle-cuerpo"),
  cerrarDetalle: document.querySelector(".detalle__cerrar"),
};

function precioFinal(producto) {
  if (producto.descuento > 0) {
    return producto.precio * (1 - producto.descuento / 100);
  }
  return producto.precio;
}

function crearTarjeta(producto) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  const tieneDescuento = producto.descuento > 0;

  tarjeta.innerHTML = `
    <div class="tarjeta__imagen">
      <img src="${producto.imagen}" alt="${producto.nombre}"
           onerror="this.remove(); this.parentElement.textContent='Imagen próximamente';">
    </div>
    <span class="tarjeta__marca">${producto.marca}</span>
    <h3 class="tarjeta__nombre">${producto.nombre}</h3>
    <div class="tarjeta__precios">
      <span class="precio-final">${formatoMXN.format(precioFinal(producto))}</span>
      ${tieneDescuento ? `<span class="precio-anterior">${formatoMXN.format(producto.precio)}</span>
      <span class="etiqueta-descuento">-${producto.descuento}%</span>` : ""}
    </div>
    <div class="tarjeta__acciones">
      <button type="button" class="boton" data-id="${producto.id}">Ver detalles</button>
      <button type="button" class="boton boton-carrito" data-carrito="${producto.id}">Agregar al carrito</button>
    </div>
  `;

  return tarjeta;
}

// Revisa si un producto coincide con la búsqueda y la categoría elegida
function coincideFiltros(producto) {
  const texto = elementos.buscador.value.trim().toLowerCase();
  const categoria = elementos.categoria.value;

  const coincideTexto =
    producto.nombre.toLowerCase().includes(texto) ||
    producto.marca.toLowerCase().includes(texto);
  const coincideCategoria =
    categoria === "todas" || producto.categoria === categoria;

  return coincideTexto && coincideCategoria;
}

function ordenar(lista) {
  const orden = elementos.orden.value;
  if (orden === "mayor") {
    lista.sort((a, b) => precioFinal(b) - precioFinal(a));
  } else if (orden === "menor") {
    lista.sort((a, b) => precioFinal(a) - precioFinal(b));
  }
  return lista;
}

function renderizarPromociones() {
  const promos = ordenar(
    productos.filter((p) => p.descuento > 0 && coincideFiltros(p))
  );

  elementos.promos.innerHTML = "";
  promos.forEach((p) => elementos.promos.appendChild(crearTarjeta(p)));

  // Si no hay promociones que coincidan, se oculta la sección completa
  elementos.seccionPromos.hidden = promos.length === 0;
}

function renderizarInventario() {
  const filtrados = ordenar(productos.filter(coincideFiltros));

  elementos.lista.innerHTML = "";

  if (filtrados.length === 0) {
    elementos.lista.innerHTML =
      '<p class="sin-resultados">No encontramos productos con esos criterios.</p>';
  } else {
    filtrados.forEach((p) => elementos.lista.appendChild(crearTarjeta(p)));
  }

  elementos.resultados.textContent = `${filtrados.length} producto(s) encontrado(s)`;
  renderizarPromociones();
}

function abrirDetalle(id) {
  const producto = productos.find((p) => p.id === Number(id));
  if (!producto) return;

  const filas = Object.entries(producto.especificaciones)
    .map(([clave, valor]) => `<tr><td>${clave}</td><td>${valor}</td></tr>`)
    .join("");

  elementos.detalleCuerpo.innerHTML = `
    <span class="tarjeta__marca">${producto.marca} · ${producto.categoria}</span>
    <h3>${producto.nombre}</h3>
    <p class="detalle__descripcion">${producto.descripcion}</p>
    <table class="tabla-especificaciones">${filas}</table>
    <a href="contacto.html?producto=${producto.id}" class="boton boton--contacto">Contactar sobre este producto</a>
  `;

  elementos.detalle.showModal();
}

elementos.buscador.addEventListener("input", renderizarInventario);
elementos.categoria.addEventListener("change", renderizarInventario);
elementos.orden.addEventListener("change", renderizarInventario);

document.addEventListener("click", async (e) => {
  const botonCarrito = e.target.closest("[data-carrito]");
  if (botonCarrito) {
    await agregarAlCarrito(Number(botonCarrito.dataset.carrito));
    botonCarrito.textContent = "Agregado";
    setTimeout(() => {
      botonCarrito.textContent = "Agregar al carrito";
    }, 1500);
    return;
  }

  const boton = e.target.closest(".boton[data-id]");
  if (boton) abrirDetalle(boton.dataset.id);
});

elementos.cerrarDetalle.addEventListener("click", () => {
  elementos.detalle.close();
});

elementos.detalle.addEventListener("click", (e) => {
  if (e.target === elementos.detalle) elementos.detalle.close();
});

async function cargarProductos() {
  try {
    const respuesta = await fetch("data/productos.json");
    if (!respuesta.ok) throw new Error("No se pudo cargar el catálogo");
    productos = await respuesta.json();
    renderizarInventario();
  } catch (error) {
    elementos.lista.innerHTML =
      '<p class="sin-resultados">No fue posible cargar los productos.</p>';
    console.error(error);
  }
}

cargarProductos();
