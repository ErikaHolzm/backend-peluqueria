require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('../config/db'); // ahora procesa las variables de entorno

const saltRounds = 10;

const nombre = 'Admin Dueño';
const email = 'admin@tusitio.com';
const password = 'Admin1234';
const role = 'admin';

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error al encriptar:', err);
    process.exit(1);
  }

  const sql = 'INSERT INTO usuarios (nombre, email, contrasena, role) VALUES (?, ?, ?, ?)';
  db.query(sql, [nombre, email, hash, role], (err, result) => {
    if (err) {
      console.error('Error al insertar admin:', err);
      process.exit(1);
    }

    console.log('Usuario admin creado correctamente');
    process.exit(0);
  });
});
