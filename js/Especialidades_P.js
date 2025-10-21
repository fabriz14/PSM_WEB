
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

const API_URL = "http://localhost:3000/api";

// 🩺 Cargar especialidades desde la API
async function cargarEspecialidades() {
  try {
    const res = await fetch(`${API_URL}/especialidades`);
    const especialidades = await res.json();
    const contenedor = document.getElementById("especialidades-list");

    contenedor.innerHTML = "";

    especialidades.forEach(esp => {
      const card = document.createElement("div");
      card.classList.add("card");
      card.innerHTML = `
        <img src="${esp.imagen || '../archivos/imagenes/especialidades/default.jpg'}" alt="${esp.nombre}" class="card-img">
        <h3>${esp.nombre}</h3>
        <p>${esp.descripcion ? esp.descripcion.substring(0, 100) + "..." : "Sin descripción"}</p>
      `;
      card.addEventListener("click", () => mostrarModal(esp));
      contenedor.appendChild(card);
    });
  } catch (err) {
    console.error("Error cargando especialidades:", err);
  }
}


// 🪟 Mostrar modal con detalle
function mostrarModal(especialidad) {
  const modal = document.getElementById("especialidadModal");
  document.getElementById("modalTitulo").textContent = especialidad.nombre;
  document.getElementById("modalDescripcion").textContent = especialidad.descripcion || "Sin descripción disponible.";

  const contProfesionales = document.getElementById("modalProfesionales");
  contProfesionales.innerHTML = "";

 if (especialidad.profesionales.length > 0) {
  especialidad.profesionales.forEach(prof => {
    const card = document.createElement("div");
    card.classList.add("prof-card");
    card.innerHTML = `
      <div class="prof-info">
        <img src="${prof.imagen || '../archivos/imagenes/profesionales/default.jpg'}" alt="${prof.nombre}" class="prof-img">
        <div>
          <h4>${prof.nombre} ${prof.apellido}</h4>
          <p><strong>Experiencia:</strong> ${prof.experiencia || "No especificada"}</p>
          <p><strong>Correo:</strong> ${prof.email}</p>
          ${prof.telefono ? `<p><strong>Teléfono:</strong> ${prof.telefono}</p>` : ""}
        </div>
      </div>
    `;
    contProfesionales.appendChild(card);
  });
} else {
    contProfesionales.innerHTML = "<p>No hay profesionales registrados en esta especialidad.</p>";
  }

  modal.style.display = "flex";
}

// 🔻 Cerrar modal
document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("especialidadModal").style.display = "none";
});
window.addEventListener("click", (e) => {
  const modal = document.getElementById("especialidadModal");
  if (e.target === modal) modal.style.display = "none";
});

// 🚀 Ejecutar carga al inicio
cargarEspecialidades();



