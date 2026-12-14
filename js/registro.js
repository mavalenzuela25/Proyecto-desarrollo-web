const formulario = document.getElementById("form-registro");
const avisoError = document.getElementById("aviso-error");

const SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/;
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mostrarError(texto) {
  avisoError.textContent = texto;
  avisoError.hidden = false;
}

function irAlLogin() {
  window.location.href = "login.html";
}

function mostrarExito() {
  if (typeof Toastify === "function") {
    Toastify({
      text: "Registro exitoso",
      duration: 2000,
      gravity: "top",
      position: "right",
      style: { background: "#16a34a" },
    }).showToast();
  }

  setTimeout(irAlLogin, 2000);
}

formulario.addEventListener("submit", async (e) => {
  e.preventDefault();
  avisoError.hidden = true;

  const nombre = document.getElementById("nombre").value.trim();
  const apellidos = document.getElementById("apellidos").value.trim();
  const correo = document.getElementById("correo").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const confirmar = document.getElementById("confirmar").value;

  if (!nombre || !apellidos || !correo || !password || !confirmar) {
    mostrarError("Completa todos los campos.");
    return;
  }

  if (!SOLO_LETRAS.test(nombre) || !SOLO_LETRAS.test(apellidos)) {
    mostrarError("Nombre y apellidos solo pueden tener letras.");
    return;
  }

  if (!CORREO_VALIDO.test(correo)) {
    mostrarError("Escribe un correo válido, por ejemplo nombre@correo.com.");
    return;
  }

  if (password.length < 8) {
    mostrarError("La contraseña debe tener al menos 8 caracteres.");
    return;
  }

  if (password !== confirmar) {
    mostrarError("Las contraseñas no coinciden.");
    return;
  }

  if (!window.crypto || !window.crypto.subtle) {
    mostrarError("Abre el sitio con Live Server en localhost para poder guardar la cuenta.");
    return;
  }

  try {
    const existente = await buscarUsuario(correo);
    if (existente) {
      mostrarError("Ya existe una cuenta con ese correo.");
      return;
    }

    const passwordEncriptada = await encriptarPassword(password);

    await guardarUsuario({
      correo,
      nombre,
      apellidos,
      password: passwordEncriptada,
    });
  } catch (error) {
    console.error(error);
    mostrarError(`No fue posible guardar la cuenta: ${error.message || error.name}`);
    return;
  }

  mostrarExito();
});
