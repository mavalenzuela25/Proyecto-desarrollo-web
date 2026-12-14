const formulario = document.getElementById("form-login");
const avisoError = document.getElementById("aviso-error");

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mostrarError(texto) {
  avisoError.textContent = texto;
  avisoError.hidden = false;
}

formulario.addEventListener("submit", async (e) => {
  e.preventDefault();
  avisoError.hidden = true;

  const correo = document.getElementById("correo").value.trim().toLowerCase();
  const password = document.getElementById("password").value;

  if (!correo || !password) {
    mostrarError("Completa todos los campos.");
    return;
  }

  if (!CORREO_VALIDO.test(correo)) {
    mostrarError("Escribe un correo válido.");
    return;
  }

  try {
    const usuario = await buscarUsuario(correo);
    const passwordEncriptada = await encriptarPassword(password);

    if (!usuario || usuario.password !== passwordEncriptada) {
      mostrarError("Correo o contraseña incorrectos.");
      return;
    }

    sessionStorage.setItem("usuarioActivo", usuario.nombre);
    sessionStorage.setItem("usuarioCorreo", usuario.correo);
    await fusionarCarritoInvitado(usuario.correo);
  } catch (error) {
    console.error(error);
    mostrarError("No fue posible iniciar sesión. Intenta de nuevo.");
    return;
  }

  const desdeCarrito =
    new URLSearchParams(window.location.search).get("desde") === "carrito";
  window.location.href = desdeCarrito ? "carrito.html" : "index.html";
});