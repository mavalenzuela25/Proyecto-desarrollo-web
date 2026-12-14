const NOMBRE_BD = "cool-center";
const VERSION_BD = 2;
const ALMACEN_USUARIOS = "usuarios";
const ALMACEN_CARRITOS = "carritos";

function abrirBD() {
  return new Promise((resolver, rechazar) => {
    const solicitud = indexedDB.open(NOMBRE_BD, VERSION_BD);

    solicitud.onupgradeneeded = () => {
      const bd = solicitud.result;
      if (!bd.objectStoreNames.contains(ALMACEN_USUARIOS)) {
        bd.createObjectStore(ALMACEN_USUARIOS, { keyPath: "correo" });
      }
      if (!bd.objectStoreNames.contains(ALMACEN_CARRITOS)) {
        bd.createObjectStore(ALMACEN_CARRITOS, { keyPath: "clave" });
      }
    };

    solicitud.onsuccess = () => resolver(solicitud.result);
    solicitud.onerror = () => rechazar(solicitud.error);
  });
}

async function encriptarPassword(texto) {
  const datos = new TextEncoder().encode(texto);
  const buffer = await crypto.subtle.digest("SHA-256", datos);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function guardarUsuario(usuario) {
  const bd = await abrirBD();
  return new Promise((resolver, rechazar) => {
    const transaccion = bd.transaction(ALMACEN_USUARIOS, "readwrite");
    transaccion.objectStore(ALMACEN_USUARIOS).add(usuario);
    transaccion.oncomplete = () => resolver(true);
    transaccion.onerror = () => rechazar(transaccion.error);
  });
}

async function buscarUsuario(correo) {
  const bd = await abrirBD();
  return new Promise((resolver, rechazar) => {
    const solicitud = bd
      .transaction(ALMACEN_USUARIOS, "readonly")
      .objectStore(ALMACEN_USUARIOS)
      .get(correo);
    solicitud.onsuccess = () => resolver(solicitud.result || null);
    solicitud.onerror = () => rechazar(solicitud.error);
  });
}

// ---- Carrito ----

function obtenerClaveCarrito() {
  return sessionStorage.getItem("usuarioCorreo") || "invitado";
}

async function obtenerCarrito(clave) {
  const bd = await abrirBD();
  return new Promise((resolver, rechazar) => {
    const solicitud = bd
      .transaction(ALMACEN_CARRITOS, "readonly")
      .objectStore(ALMACEN_CARRITOS)
      .get(clave);
    solicitud.onsuccess = () =>
      resolver(solicitud.result ? solicitud.result.items : []);
    solicitud.onerror = () => rechazar(solicitud.error);
  });
}

async function guardarCarrito(clave, items) {
  const bd = await abrirBD();
  return new Promise((resolver, rechazar) => {
    const transaccion = bd.transaction(ALMACEN_CARRITOS, "readwrite");
    transaccion.objectStore(ALMACEN_CARRITOS).put({ clave, items });
    transaccion.oncomplete = () => {
      window.dispatchEvent(new Event("carrito-cambio"));
      resolver(true);
    };
    transaccion.onerror = () => rechazar(transaccion.error);
  });
}

async function agregarAlCarrito(productoId) {
  const clave = obtenerClaveCarrito();
  const items = await obtenerCarrito(clave);
  const existente = items.find((i) => i.id === productoId);

  if (existente) {
    existente.cantidad += 1;
  } else {
    items.push({ id: productoId, cantidad: 1 });
  }

  await guardarCarrito(clave, items);
}

async function cambiarCantidadCarrito(productoId, nuevaCantidad) {
  const clave = obtenerClaveCarrito();
  let items = await obtenerCarrito(clave);

  if (nuevaCantidad <= 0) {
    items = items.filter((i) => i.id !== productoId);
  } else {
    items = items.map((i) =>
      i.id === productoId ? { ...i, cantidad: nuevaCantidad } : i
    );
  }

  await guardarCarrito(clave, items);
}

async function vaciarCarrito(clave) {
  await guardarCarrito(clave, []);
}

// Pasa lo que el invitado agregó a la cuenta del usuario al iniciar sesión
async function fusionarCarritoInvitado(correo) {
  const invitado = await obtenerCarrito("invitado");
  if (invitado.length === 0) return;

  const usuario = await obtenerCarrito(correo);

  invitado.forEach((item) => {
    const existente = usuario.find((i) => i.id === item.id);
    if (existente) {
      existente.cantidad += item.cantidad;
    } else {
      usuario.push({ ...item });
    }
  });

  await guardarCarrito(correo, usuario);
  await guardarCarrito("invitado", []);
}