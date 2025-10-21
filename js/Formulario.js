document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formEvaluacion");
  const mensaje = document.getElementById("mensaje");

  // Obtener el usuario autenticado desde localStorage
  const usuario = JSON.parse(localStorage.getItem("user"));

  if (!usuario) {
    mensaje.innerHTML = `<p class="error">Debes iniciar sesión para completar el formulario.</p>`;
    form.style.display = "none";
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const respuestas = {
      ansiedad: form.ansiedad.value,
      autolesion: form.autolesion.value,
      depresion: form.depresion.value,
      antecedentes: form.antecedentes.value,
      objetivo: form.objetivo.value.trim(),
    };

    try {
      const res = await fetch("http://localhost:3000/api/formulario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paciente_id: usuario.id,
          respuestas,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        mensaje.innerHTML = `<p class="success">Formulario enviado correctamente ✅</p>`;
        form.reset();
      } else {
        mensaje.innerHTML = `<p class="error">${data.error || "Error al enviar"}</p>`;
      }
    } catch (error) {
      console.error(error);
      mensaje.innerHTML = `<p class="error">Error de conexión con el servidor</p>`;
    }
  });
});

// Perfil y autenticación
const user = JSON.parse(localStorage.getItem("user"));
  if (!user || user.rol !== "paciente") window.location.href = "../html/Login.html";

  // Mostrar datos del usuario en el modal
  document.getElementById("userName").textContent = user.nombre;
  document.getElementById("userEmail").textContent = user.email;
  document.getElementById("userRole").textContent = user.rol;

  // Modal funcionalidad
  const profileBtn = document.getElementById("profileBtn");
  const modal = document.getElementById("profileModal");
  const closeModal = document.getElementById("closeModal");

  profileBtn.onclick = () => modal.style.display = "flex";
  closeModal.onclick = () => modal.style.display = "none";

  window.onclick = (event) => {
    if (event.target === modal) modal.style.display = "none";
  };

  // Cerrar sesión
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "../html/Login.html";
  });
