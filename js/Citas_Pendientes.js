const API_CITAS = "http://localhost:3000/api/citas";

// Al cargar la página, obtener citas pendientes
document.addEventListener("DOMContentLoaded", () => {
  fetchCitasPendientes();
});

// Obtener citas pendientes
async function fetchCitasPendientes() {
  const res = await fetch(`${API_CITAS}/pendientes`);
  const citas = await res.json();

  const tabla = document.getElementById("tablaCitasPendientes");
  tabla.innerHTML = "";

  if (citas.length === 0) {
    tabla.innerHTML = `<tr><td colspan="6">No hay citas pendientes</td></tr>`;
    return;
  }

  citas.forEach(cita => {
    tabla.innerHTML += `
      <tr>
        <td>${cita.paciente_nombre || "-"}</td>
        <td>${cita.profesional_nombre || "-"}</td>
        <td>${cita.especialidad_nombre || "-"}</td>
        <td>${cita.fecha}</td>
        <td>${cita.observaciones || "-"}</td>
        <td>
          <button onclick="actualizarEstado(${cita.id}, 'confirmada')">Confirmar</button>
          <button onclick="actualizarEstado(${cita.id}, 'cancelada')">Rechazar</button>
        </td>
      </tr>
    `;
  });
}

// Cambiar estado de la cita
async function actualizarEstado(id, nuevoEstado) {
  if (!confirm(`¿Seguro que deseas marcar esta cita como ${nuevoEstado}?`)) return;
console.log(id, nuevoEstado);
  const res = await fetch(`${API_CITAS}/${id}/estado`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado: nuevoEstado })
  });

  const data = await res.json();
  alert(data.message);
  fetchCitasPendientes(); // recargar tabla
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
