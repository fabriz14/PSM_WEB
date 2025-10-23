const API_URL = "http://localhost:3000/api/especialidades";

const form = document.getElementById("formEspecialidad");
const tabla = document.getElementById("tablaEspecialidades");

// Cargar especialidades al iniciar
fetchEspecialidades();

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData();
  formData.append("nombre", document.getElementById("nombre").value);
  formData.append("descripcion", document.getElementById("descripcion").value);
  if (document.getElementById("imagen").files[0]) {
    formData.append("imagen", document.getElementById("imagen").files[0]);
  }

  const res = await fetch(API_URL, {
    method: "POST",
    body: formData
  });

  const data = await res.json();
  alert(data.message);
  fetchEspecialidades();
  form.reset();
});


// Obtener especialidades
async function fetchEspecialidades() {
  const res = await fetch(API_URL);
  const especialidades = await res.json();

  tabla.innerHTML = "";
  especialidades.forEach(esp => {
  tabla.innerHTML += `
    <tr>
      <td>${esp.id}</td>
      <td>${esp.nombre}</td>
      <td>${esp.descripcion || "-"}</td>
      <td>
        ${esp.imagen ? `<img src="${esp.imagen}" width="60">` : "Sin imagen"}
      </td>
      <td><button class="delete-btn" onclick="eliminar(${esp.id})">Eliminar</button></td>
    </tr>
  `;
});

}

// Eliminar especialidad
async function eliminar(id) {
  if (!confirm("¿Seguro que deseas eliminar esta especialidad?")) return;

  const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  const data = await res.json();
  alert(data.message);
  fetchEspecialidades();
}

// Perfil y autenticación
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

