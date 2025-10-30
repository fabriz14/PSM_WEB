const API_URL = "http://localhost:3000/api";

// Tabs (Login / Registro)
const btnLogin = document.getElementById("btnLogin");
const btnRegister = document.getElementById("btnRegister");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

btnLogin.addEventListener("click", () => {
  btnLogin.classList.add("active");
  btnRegister.classList.remove("active");
  loginForm.classList.add("active");
  registerForm.classList.remove("active");
});

btnRegister.addEventListener("click", () => {
  btnRegister.classList.add("active");
  btnLogin.classList.remove("active");
  registerForm.classList.add("active");
  loginForm.classList.remove("active");
});

// 🟢 REGISTRO
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = document.getElementById("registerName").value;
  const email = document.getElementById("registerEmail").value;
  const contraseña = document.getElementById("registerPassword").value;
  const errorP = document.getElementById("registerError");

  try {
    const res = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, email, contraseña }),
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Error al registrarse");

    alert("Registro exitoso. Ahora puedes iniciar sesión.");
    btnLogin.click(); // Cambiar al formulario de login
    registerForm.reset();
    errorP.textContent = "";
  } catch (err) {
    errorP.textContent = err.message;
  }
});

// 🔵 LOGIN
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const contraseña = document.getElementById("loginPassword").value;
  const errorP = document.getElementById("loginError");

  try {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, contraseña }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al iniciar sesión");

    // Guardar sesión
    localStorage.setItem("user", JSON.stringify(data.user));

    // Redirigir según el rol
    if (data.user.rol === "admin") {
      window.location.href = "../html/Crear_Especialidades.html";
    } else {
      window.location.href = "../html/Especialidades_P.html";
    }

  } catch (err) {
    errorP.textContent = err.message;
  }
});
