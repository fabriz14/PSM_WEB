document.addEventListener("DOMContentLoaded", async () => {
  const contenedor = document.getElementById("profesionales-container");
  const buscador = document.getElementById("buscador");
  const modal2 = document.getElementById("modal2");
  const cerrarModal2 = document.getElementById("cerrarModal2");
  const form = document.getElementById("formCita");
  const profesionalIdInput = document.getElementById("profesional_id");
  const especialidadIdInput = document.getElementById("especialidad_id");

  let profesionales = [];

  // Cargar profesionales
  async function cargarProfesionales() {
    try {
      const res = await fetch("http://localhost:3000/api/profesionales");
      profesionales = await res.json();
      mostrarProfesionales(profesionales);
    } catch (err) {
      console.error("Error cargando profesionales:", err);
    }
  }

  // Mostrar cards
  function mostrarProfesionales(lista) {
    contenedor.innerHTML = "";
    lista.forEach((p) => {
      const card = document.createElement("div");
      card.classList.add("card-profesional");
      card.innerHTML = `
        <img src="${p.imagen}" alt="${p.nombre}">
        <h3>${p.nombre} ${p.apellido}</h3>
        <p><b>Especialidad:</b> ${p.especialidad}</p>
        <p>${p.experiencia}</p>
      `;
      card.addEventListener("click", () => abrirModal(p));
      contenedor.appendChild(card);
    });
  }

  // Filtrar por nombre
  buscador.addEventListener("input", () => {
    const filtro = buscador.value.toLowerCase();
    const filtrados = profesionales.filter((p) =>
      `${p.nombre} ${p.apellido}`.toLowerCase().includes(filtro)
    );
    mostrarProfesionales(filtrados);
  });

  // Abrir modal
  function abrirModal(prof) {
    profesionalIdInput.value = prof.id;
    especialidadIdInput.value = prof.especialidad_id;
    modal2.style.display = "flex";
  }

  cerrarModal2.addEventListener("click", () => {
    modal2.style.display = "none";
  });

  window.addEventListener("click", (e) => {
    if (e.target === modal2) modal2.style.display = "none";
  });

  // Enviar cita
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const usuario = JSON.parse(localStorage.getItem("user")); // paciente logueado
    if (!usuario) {
      alert("Debe iniciar sesión para agendar una cita.");
      return;
    }

    const datos = {
      paciente_id: usuario.id,
      profesional_id: form.profesional_id.value,
      especialidad_id: form.especialidad_id.value,
      fecha: form.fecha.value,
      observaciones: form.observaciones.value,
    };

    try {
      const res = await fetch("http://localhost:3000/api/citas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });

      if (!res.ok) throw new Error("Error al registrar cita");
      alert("Cita agendada correctamente");
      form.reset();
      modal2.style.display = "none";
    } catch (err) {
      console.error(err);
      alert("Error al agendar cita");
    }
  });

  // Iniciar
  cargarProfesionales();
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

  profileBtn.onclick = () => modal.style.display = "flex", cargarEstadoSolicitud();
  closeModal.onclick = () => modal.style.display = "none";

  window.onclick = (event) => {
    if (event.target === modal) modal.style.display = "none";
  };

  // Cerrar sesión
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "../html/Login.html";
  });


  //ultima solicitud
async function cargarEstadoSolicitud() {
  const contenedorEstado = document.getElementById("estadoSolicitud");

  try {
    const response = await fetch(`http://localhost:3000/api/estado_solicitud/${user.id}`);
    const data = await response.json();

    if (!data || data.length === 0) {
      contenedorEstado.innerHTML = `
        <p><strong>Estado de solicitud:</strong> Usted no realizó ninguna solicitud.</p>
      `;
    } else {
      const ultima = data[0];
      let color = "black";
      if (ultima.estado === "pendiente") color = "orange";
      else if (ultima.estado === "aceptado") color = "green";
      else if (ultima.estado === "rechazado") color = "red";

      contenedorEstado.innerHTML = `
        <p><strong>Estado de solicitud:</strong> <span style="color:${color};">${ultima.estado}</span></p>
        <p><strong>Fecha:</strong> ${new Date(ultima.fecha).toLocaleDateString()}</p>
      `;
    }
  } catch (error) {
    console.error("Error al obtener estado de solicitud:", error);
    contenedorEstado.innerHTML = `
      <p><strong>Estado de solicitud:</strong> Error al cargar los datos.</p>
    `;
  }
}