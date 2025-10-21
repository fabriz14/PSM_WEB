const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use('/archivos', express.static('archivos'));

// Conexión con la base de datos
const db = new sqlite3.Database("./DB/database.db", (err) => {
  if (err) console.error("❌ Error al conectar con la base de datos:", err);
  else console.log("✅ Conectado a la base de datos SQLite");
});

// ----------------------------
// 🔹 REGISTRO DE USUARIO
// ----------------------------
app.post("/api/register", async (req, res) => {
  try {
    const { nombre, email, contraseña } = req.body;

    if (!nombre || !email || !contraseña) {
      return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    // Encriptar contraseña
    const hash = await bcrypt.hash(contraseña, 10);

    const query = `
      INSERT INTO usuarios (nombre, email, contraseña, rol)
      VALUES (?, ?, ?, 'paciente')
    `;
    db.run(query, [nombre, email, hash], function (err) {
      if (err) {
        if (err.message.includes("UNIQUE")) {
          return res.status(400).json({ error: "El correo ya está registrado" });
        }
        console.error(err);
        return res.status(500).json({ error: "Error al registrar usuario" });
      }

      res.json({
        success: true,
        message: "Usuario registrado correctamente",
        user_id: this.lastID,
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// ----------------------------
// 🔹 LOGIN DE USUARIO / ADMIN
// ----------------------------
app.post("/api/login", (req, res) => {
  const { email, contraseña } = req.body;

  if (!email || !contraseña)
    return res.status(400).json({ error: "Faltan campos obligatorios" });

  const query = "SELECT * FROM usuarios WHERE email = ? AND activo = 1";
  db.get(query, [email], async (err, user) => {
    if (err) return res.status(500).json({ error: "Error en la base de datos" });

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Comparar contraseña
    const isMatch = await bcrypt.compare(contraseña, user.contraseña);
    if (!isMatch) return res.status(401).json({ error: "Contraseña incorrecta" });

    // Usuario válido
    res.json({
      success: true,
      message: "Inicio de sesión exitoso",
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
    });
  });
});

// ----------------------------
// 🔹 CREAR ADMIN POR DEFECTO
// ----------------------------
db.get("SELECT * FROM usuarios WHERE email = 'admin@saludmental.com'", (err, row) => {
  if (!row) {
    const adminPassword = bcrypt.hashSync("admin123", 10);
    db.run(
      `INSERT INTO usuarios (nombre, email, contraseña, rol) VALUES (?, ?, ?, 'admin')`,
      ["Administrador", "admin@saludmental.com", adminPassword],
      (err) => {
        if (err) console.error("❌ Error creando admin:", err);
        else console.log("👤 Admin por defecto creado: admin@saludmental.com / admin123");
      }
    );
  }
});

// ----------------------------
// 📌 Obtener especialidades con sus profesionales
// ----------------------------
function dbAll(query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

app.get("/api/especialidades", async (req, res) => {
  try {
    const especialidades = await dbAll("SELECT * FROM especialidades");

    const resultados = [];
    for (const esp of especialidades) {
      const profesionales = await dbAll(
        "SELECT id, nombre, apellido, email, telefono, experiencia, imagen FROM profesionales WHERE especialidad_id = ?",
        [esp.id]
      );
      resultados.push({ ...esp, profesionales });
    }

    res.json(resultados);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener especialidades" });
  }
});

// ----------------------------
// 📌 Obtener profesionales
// ----------------------------
app.get("/api/profesionales", async (req, res) => {
  try {
    const profesionales = await dbAll("SELECT p.id, p.nombre, p.apellido, p.email, p.telefono, p.experiencia, p.imagen, p.especialidad_id, e.nombre AS especialidad FROM profesionales p JOIN especialidades e ON p.especialidad_id = e.id");
    res.json(profesionales);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener profesionales" });
  }
});

//-----------------------------
// Crear una nueva cita
//-----------------------------
app.post("/api/citas", async (req, res) => {
  try {
    const { paciente_id, especialidad_id, profesional_id, fecha, observaciones } = req.body;

    await db.run(
      `INSERT INTO citas (paciente_id, especialidad_id, profesional_id, fecha, observaciones)
       VALUES (?, ?, ?, ?, ?)`,
      [paciente_id, especialidad_id, profesional_id, fecha, observaciones]
    );

    res.json({ mensaje: "Cita registrada correctamente" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al registrar cita" });
  }
});

//-----------------------------
// Guardar formulario de evaluación
//----------------------------- 

app.post("/api/formulario", async (req, res) => {
    console.log("llega aqui");
  try {
    const { paciente_id, respuestas } = req.body;

    if (!paciente_id || !respuestas) {
      return res.status(400).json({ error: "Datos incompletos" });
    }

    const respuestasJSON = JSON.stringify(respuestas);
     
    await db.run(
      `INSERT INTO formularios (paciente_id, tipo, respuestas)
       VALUES (?, 'evaluacion', ?)`,
      [paciente_id, respuestasJSON]
    );

    res.json({ message: "Formulario guardado correctamente" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al guardar el formulario" });
  }
});

// ----------------------------
// 🚀 Iniciar servidor
// ----------------------------
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
