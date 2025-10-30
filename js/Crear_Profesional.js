const API_PROF = "http://localhost:3000/api/profesionales";
const API_ESP = "http://localhost:3000/api/especialidades";

const form = document.getElementById("formProfesional");
const tabla = document.getElementById("tablaProfesionales");
const selectEspecialidad = document.getElementById("especialidad_id");

// Al iniciar, cargamos especialidades y profesionales
document.addEventListener("DOMContentLoaded", async () => {
  await cargarEspecialidades();
  await fetchProfesionales();
});

// Envío del formulario
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData();
  formData.append("nombre", document.getElementById("nombre").value);
  formData.append("apellido", document.getElementById("apellido").value);
  formData.append("email", document.getElementById("email").value);
  formData.append("telefono", document.getElementById("telefono").value);
  formData.append("experiencia", document.getElementById("experiencia").value);
  formData.append("especialidad_id", document.getElementById("especialidad_id").value);

  const imagen = document.getElementById("imagen").files[0];
  if (imagen) {
    formData.append("imagen", imagen);
  }

  const res = await fetch(API_PROF, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  alert(data.message || "Profesional agregado correctamente");
  form.reset();
  await fetchProfesionales();
});

// Obtener especialidades y llenar el <select>
async function cargarEspecialidades() {
  try {
    const res = await fetch(API_ESP);
    const especialidades = await res.json();

    selectEspecialidad.innerHTML = "<option value='' disabled selected>Seleccione una especialidad</option>";
    especialidades.forEach(esp => {
      const option = document.createElement("option");
      option.value = esp.id;
      option.textContent = esp.nombre;
      selectEspecialidad.appendChild(option);
    });
  } catch (error) {
    console.error("Error al cargar especialidades:", error);
  }
}

// Obtener profesionales
async function fetchProfesionales() {
  try {
    const res = await fetch(API_PROF);
    const profesionales = await res.json();
    
    tabla.innerHTML = "";
    profesionales.forEach(prof => {
      tabla.innerHTML += `
        <tr>
          <td>${prof.id}</td>
          <td>${prof.nombre}</td>
          <td>${prof.apellido}</td>
          <td>${prof.email}</td>
          <td>${prof.telefono}</td>
          <td>${prof.experiencia || "-"}</td>
          <td>${prof.especialidad_nombre || "Sin especialidad"}</td>
          <td>${prof.imagen ? `<img src="${prof.imagen}" width="60">` : "Sin imagen"}</td>
          <td><button class="delete-btn" onclick="eliminar(${prof.id})">Eliminar</button></td>
        </tr>
      `;
    });
  } catch (error) {
    console.error("Error al obtener profesionales:", error);
  }
}

// Eliminar profesional
async function eliminar(id) {
  if (!confirm("¿Seguro que deseas eliminar este profesional?")) return;

  const res = await fetch(`${API_PROF}/${id}`, { method: "DELETE" });
  const data = await res.json();
  alert(data.message);
  await fetchProfesionales();
}

// Verificación de sesión y perfil
const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.rol !== "admin") window.location.href = "../html/Login.html";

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
