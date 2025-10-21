const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.db', (err) => {
  if (err) console.error('❌ Error al conectar con la base de datos:', err);
  else console.log('✅ Conectado a la base de datos SQLite');
});

// Crear tablas
db.serialize(() => {
  console.log('🧱 Creando tablas...');

  // Tabla Usuarios
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      contraseña TEXT NOT NULL,
      rol TEXT CHECK(rol IN ('admin', 'paciente')) NOT NULL DEFAULT 'paciente',
      fecha_registro TEXT DEFAULT (datetime('now')),
      activo INTEGER DEFAULT 1
    )
  `);

  // Tabla Especialidades
  db.run(`
    CREATE TABLE IF NOT EXISTS especialidades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      imagen TEXT, -- ruta a la imagen
      descripcion TEXT
    )
  `);

  // Tabla Profesionales
  db.run(`
    CREATE TABLE IF NOT EXISTS profesionales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    telefono TEXT,
    experiencia TEXT, -- años o descripción breve
    especialidad_id INTEGER NOT NULL,
    imagen TEXT, -- ruta a la imagen
    FOREIGN KEY (especialidad_id) REFERENCES especialidades(id)
    )
    `);

  // Tabla Citas
  db.run(`
    CREATE TABLE IF NOT EXISTS citas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL,
      especialidad_id INTEGER NOT NULL,
      profesional_id INTEGER,
      fecha TEXT NOT NULL,
      estado TEXT CHECK(estado IN ('pendiente', 'confirmada', 'cancelada', 'completada')) DEFAULT 'pendiente',
      observaciones TEXT,
      FOREIGN KEY (paciente_id) REFERENCES usuarios(id),
      FOREIGN KEY (especialidad_id) REFERENCES especialidades(id),
      FOREIGN KEY (profesional_id) REFERENCES profesionales(id)
    )
  `);

  // Tabla Formularios
  db.run(`
    CREATE TABLE IF NOT EXISTS formularios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL,
      fecha_creacion TEXT DEFAULT (datetime('now')),
      tipo TEXT CHECK(tipo IN ('evaluacion', 'historial')) DEFAULT 'evaluacion',
      respuestas TEXT NOT NULL,
      FOREIGN KEY (paciente_id) REFERENCES usuarios(id)
    )
  `);

  console.log('✅ Tablas creadas correctamente.');
});

// Cerrar conexión
db.close((err) => {
  if (err) console.error('❌ Error al cerrar la base de datos:', err);
  else console.log('🔒 Conexión cerrada correctamente.');
});
