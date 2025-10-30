const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use('/archivos', express.static('archivos'));

// Configuración almacenamiento imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "archivos/imagenes"); // carpeta donde guardamos imágenes
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // nombre único
  }
});
const upload = multer({ storage });

// Conexión con MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "12345678", // cámbialo según tu configuración
  database: "Andina"
});

db.connect((err) => {
  if (err) {
    console.error("❌ Error al conectar con MySQL:", err);
  } else {
    console.log("✅ Conectado a MySQL correctamente");
  }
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

    const hash = await bcrypt.hash(contraseña, 10);
    const query = `
      INSERT INTO usuarios (nombre, email, contraseña, rol)
      VALUES (?, ?, ?, 'paciente')
    `;

    db.query(query, [nombre, email, hash], (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ error: "El correo ya está registrado" });
        }
        console.error(err);
        return res.status(500).json({ error: "Error al registrar usuario" });
      }

      res.json({ success: true, message: "Usuario registrado correctamente", user_id: result.insertId });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// ----------------------------
// 🔹 LOGIN
// ----------------------------
app.post("/api/login", (req, res) => {
  const { email, contraseña } = req.body;

  if (!email || !contraseña)
    return res.status(400).json({ error: "Faltan campos obligatorios" });

  const query = "SELECT * FROM usuarios WHERE email = ? AND activo = 1";
  db.query(query, [email], async (err, results) => {
    if (err) return res.status(500).json({ error: "Error en la base de datos" });

    const user = results[0];
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

    const isMatch = await bcrypt.compare(contraseña, user.contraseña);
    if (!isMatch) return res.status(401).json({ error: "Contraseña incorrecta" });

    res.json({
      success: true,
      message: "Inicio de sesión exitoso",
      user: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol }
    });
  });
});

// ----------------------------
// 🔹 Crear Admin por defecto
// ----------------------------
db.query("SELECT * FROM usuarios WHERE email = 'admin@saludmental.com'", (err, results) => {
  if (results.length === 0) {
    const adminPassword = bcrypt.hashSync("admin123", 10);
    db.query(
      `INSERT INTO usuarios (nombre, email, contraseña, rol) VALUES (?, ?, ?, 'admin')`,
      ["Administrador", "admin@saludmental.com", adminPassword]
    );
    console.log("👤 Admin creado: admin@saludmental.com / admin123");
  }
});

// ----------------------------
// 📌 Obtener especialidades con profesionales
// ----------------------------
app.get("/api/especialidades", (req, res) => {
  const queryEsp = "SELECT * FROM especialidades";
  db.query(queryEsp, async (err, especialidades) => {
    if (err) return res.status(500).json({ error: "Error al obtener especialidades" });

    const resultados = await Promise.all(especialidades.map(async esp => {
      return new Promise((resolve, reject) => {
        db.query(
          "SELECT * FROM profesionales WHERE especialidad_id = ?",
          [esp.id],
          (err, profesionales) => {
            if (err) reject(err);
            resolve({ ...esp, profesionales });
          }
        );
      });
    }));

    res.json(resultados);
  });
});

// ----------------------------
// 📌 Obtener profesionales
// ----------------------------
app.get("/api/profesionales", (req, res) => {
  const query = `
    SELECT p.*, e.nombre AS especialidad
    FROM profesionales p
    JOIN especialidades e ON p.especialidad_id = e.id
  `;
  db.query(query, (err, profesionales) => {
    if (err) return res.status(500).json({ error: "Error al obtener profesionales" });
    res.json(profesionales);
  });
});

// ----------------------------
// 📌 Crear cita
// ----------------------------
app.post("/api/citas", (req, res) => {
  const { paciente_id, especialidad_id, profesional_id, fecha, observaciones } = req.body;

  db.query(
    `INSERT INTO citas (paciente_id, especialidad_id, profesional_id, fecha, observaciones)
     VALUES (?, ?, ?, ?, ?)`,
    [paciente_id, especialidad_id, profesional_id, fecha, observaciones],
    err => {
      if (err) return res.status(500).json({ error: "Error al registrar cita" });
      res.json({ mensaje: "Cita registrada correctamente" });
    }
  );
});

// ----------------------------
// 📌 Guardar formulario
// ----------------------------
app.post("/api/formulario", (req, res) => {
  const { paciente_id, respuestas } = req.body;
  if (!paciente_id || !respuestas)
    return res.status(400).json({ error: "Datos incompletos" });

  const respuestasJSON = JSON.stringify(respuestas);
  db.query(
    `INSERT INTO formularios (paciente_id, tipo, respuestas)
     VALUES (?, 'evaluacion', ?)`,
    [paciente_id, respuestasJSON],
    err => {
      if (err) return res.status(500).json({ error: "Error al guardar formulario" });
      res.json({ message: "Formulario guardado correctamente" });
    }
  );
});


// ----------------------------
// 📌 Agregar especialidad
// ----------------------------
app.post("/api/especialidades", upload.single("imagen"), (req, res) => {
  const { nombre, descripcion } = req.body;
  const imagen = req.file ? `/archivos/imagenes/${req.file.filename}` : null;

  if (!nombre) {
    return res.status(400).json({ error: "El nombre es obligatorio" });
  }

  db.query(
    "INSERT INTO especialidades (nombre, descripcion, imagen) VALUES (?, ?, ?)",
    [nombre, descripcion, imagen],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Error al registrar especialidad" });
      res.json({ message: "Especialidad registrada con éxito", id: result.insertId });
    }
  );
});

// ----------------------------
// 📌 Eliminar especialidad
// ----------------------------
app.delete("/api/especialidades/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM especialidades WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: "No se puede eliminar. Está en uso." });
    res.json({ message: "Especialidad eliminada correctamente" });
  });
});

// ----------------------------
// 📌 Obtener todas las especialidades

app.get("/api/especialidades", (req, res) => {
  db.all("SELECT * FROM especialidades", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ----------------------------
// 📌 Agregar profesional
// ----------------------------
app.post("/api/profesionales", upload.single("imagen"), (req, res) => {
  const { nombre, apellido, email, telefono, experiencia, especialidad_id } = req.body;
  const imagen = req.file ? `/archivos/imagenes/${req.file.filename}` : null;

  // Validaciones básicas
  if (!nombre || !apellido || !email || !telefono || !especialidad_id) {
    return res.status(400).json({ error: "Todos los campos obligatorios deben completarse" });
  }

  db.query(
    `INSERT INTO profesionales (nombre, apellido, email, telefono, experiencia, especialidad_id, imagen)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [nombre, apellido, email, telefono, experiencia, especialidad_id, imagen],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Error al registrar profesional" });
      }
      res.json({ message: "Profesional registrado con éxito", id: result.insertId });
    }
  );
});

// ----------------------------
// 📌 Eliminar profesional
// ----------------------------
app.delete("/api/profesionales/:id", (req, res) => {
  const { id } = req.params;

  if (!id) return res.status(400).json({ error: "ID del profesional requerido" });

  // Primero verificamos si existe para eliminar su imagen
  db.query("SELECT imagen FROM profesionales WHERE id = ?", [id], (err, rows) => {
    if (err) return res.status(500).json({ error: "Error al buscar profesional" });
    if (rows.length === 0) return res.status(404).json({ error: "Profesional no encontrado" });

    const imagenPath = rows[0].imagen
      ? path.join(__dirname, rows[0].imagen)
      : null;

    db.query("DELETE FROM profesionales WHERE id = ?", [id], (err, result) => {
      if (err) return res.status(500).json({ error: "Error al eliminar profesional" });

      // Si existe una imagen asociada, la eliminamos del servidor
      if (imagenPath && fs.existsSync(imagenPath)) {
        fs.unlinkSync(imagenPath);
      }

      res.json({ message: "Profesional eliminado correctamente" });
    });
  });
});

// ----------------------------
// 📌 Obtener citas pendientes
// ----------------------------
app.get("/api/citas/pendientes", (req, res) => {
  const sql = `
    SELECT c.id, c.fecha, c.estado, c.observaciones,
           p.nombre AS paciente_nombre,
           CONCAT(pr.nombre, ' ', pr.apellido) AS profesional_nombre,
           e.nombre AS especialidad_nombre
    FROM citas c
    LEFT JOIN usuarios p ON c.paciente_id = p.id
    LEFT JOIN profesionales pr ON c.profesional_id = pr.id
    LEFT JOIN especialidades e ON c.especialidad_id = e.id
    WHERE c.estado = 'pendiente'
  `;

  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: "Error al obtener citas pendientes" });
    res.json(rows);
  });
});

// ----------------------------
// 📌 Actualizar estado de la cita
// ----------------------------
app.put("/api/citas/:id/estado", (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  if (!id || !estado) {
    return res.status(400).json({ error: "Datos insuficientes para actualizar el estado" });
  }

  db.query(
    "UPDATE citas SET estado = ? WHERE id = ?",
    [estado, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Error al actualizar estado de la cita" });
      if (result.affectedRows === 0) return res.status(404).json({ error: "Cita no encontrada" });
      res.json({ message: `Cita ${estado} con éxito` });
    }
  );
});

// ----------------------------
// 📌 Obtener estado de la última solicitud de cita de un paciente
// ----------------------------
app.get("/api/estado_solicitud/:id", (req, res) => {
  const { id } = req.params;
  const query = `
    SELECT estado, fecha 
    FROM citas 
    WHERE paciente_id = ? 
    ORDER BY fecha DESC 
    LIMIT 1
  `;

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error("Error al obtener estado de solicitud:", err);
      return res.status(500).json({ error: "Error en el servidor" });
    }
    res.json(result);
  });
});

// ----------------------------
// 🚀 Iniciar servidor
// ----------------------------
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
