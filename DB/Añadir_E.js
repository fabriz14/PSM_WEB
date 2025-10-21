import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function insertarDatos() {
  const db = await open({
    filename: './database.db',
    driver: sqlite3.Database
  });

  // 1️⃣ Insertar especialidades
  const especialidades = [
    {
      nombre: 'Psicología Clínica',
      descripcion: 'Enfocada en la evaluación, diagnóstico y tratamiento de los trastornos mentales y emocionales. Busca el bienestar psicológico del paciente mediante terapias y técnicas personalizadas.',
      imagen: '../archivos/imagenes/especialidades/psicologia_clinica.jpg'
    },
    {
      nombre: 'Psiquiatría',
      descripcion: 'Especialidad médica dedicada al diagnóstico, tratamiento y prevención de los trastornos mentales, utilizando terapias psicológicas y farmacológicas.',
      imagen: '../archivos/imagenes/especialidades/psiquiatria.jpg'
    },
    {
      nombre: 'Terapia Ocupacional',
      descripcion: 'Ayuda a las personas a mejorar sus habilidades para realizar actividades diarias tras sufrir lesiones, enfermedades o trastornos del desarrollo.',
      imagen: '../archivos/imagenes/especialidades/terapia_ocupacional.jpg'
    }
  ];

  for (const esp of especialidades) {
    await db.run(
      `INSERT INTO especialidades (nombre, descripcion, imagen)
       VALUES (?, ?, ?)`,
      [esp.nombre, esp.descripcion, esp.imagen]
    );
  }

  console.log('✅ Especialidades insertadas correctamente.');

  // 2️⃣ Obtener IDs de las especialidades recién insertadas
  const especialidadesDB = await db.all(`SELECT * FROM especialidades`);

  // 3️⃣ Insertar profesionales asociados
  const profesionales = [
    // Psicología Clínica
    {
      nombre: 'Ruth',
      apellido: 'Aleman',
      email: 'ruth.aleman@saludmental.com',
      telefono: '+591 64916193',
      experiencia: '20 años en terapia cognitivo-conductual y manejo de ansiedad.',
      especialidad_id: especialidadesDB[0].id,
      imagen: '../archivos/imagenes/profesionales/ruth_aleman.jpg'
    },
    {
      nombre: 'Pamela',
      apellido: 'Terceros',
      email: 'pamela.terceros@saludmental.com',
      telefono: '+591 76906810',
      experiencia: 'Especialista en trastornos del estado de ánimo y depresión.',
      especialidad_id: especialidadesDB[0].id,
      imagen: '../archivos/imagenes/profesionales/pamela_terceros.jpg'
    },

    // Psiquiatría
    {
      nombre: 'Ana',
      apellido: 'Montenegro',
      email: 'ana.montenegro@saludmental.com',
      telefono: '+591 78901234',
      experiencia: 'Psiquiatra con 8 años de experiencia en tratamientos farmacológicos de esquizofrenia y bipolaridad.',
      especialidad_id: especialidadesDB[1].id,
      imagen: '../archivos/imagenes/profesionales/ana_montenegro.jpg'
    },
    {
      nombre: 'Javier',
      apellido: 'Fernández',
      email: 'javier.fernandez@saludmental.com',
      telefono: '+591 79876543',
      experiencia: 'Enfocado en la prevención del suicidio y rehabilitación mental.',
      especialidad_id: especialidadesDB[1].id,
      imagen: '../archivos/imagenes/profesionales/javier_fernandez.jpg'
    },

    // Terapia Ocupacional
    {
      nombre: 'Mariana',
      apellido: 'Paz',
      email: 'mariana.paz@saludmental.com',
      telefono: '+591 70112233',
      experiencia: 'Especialista en rehabilitación cognitiva y motora tras accidentes cerebrovasculares.',
      especialidad_id: especialidadesDB[2].id,
      imagen: '../archivos/imagenes/profesionales/mariana_paz.jpg'
    },
    {
      nombre: 'Andrés',
      apellido: 'Quiroga',
      email: 'andres.quiroga@saludmental.com',
      telefono: '+591 76441122',
      experiencia: 'Experto en terapia infantil y estimulación temprana.',
      especialidad_id: especialidadesDB[2].id,
      imagen: '../archivos/imagenes/profesionales/andres_quiroga.jpg'
    }
  ];

  for (const prof of profesionales) {
    await db.run(
      `INSERT INTO profesionales (nombre, apellido, email, telefono, experiencia, especialidad_id, imagen)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        prof.nombre,
        prof.apellido,
        prof.email,
        prof.telefono,
        prof.experiencia,
        prof.especialidad_id,
        prof.imagen
      ]
    );
  }

  console.log('✅ Profesionales insertados correctamente.');

  await db.close();
}

insertarDatos().catch(err => console.error('❌ Error insertando datos:', err));
