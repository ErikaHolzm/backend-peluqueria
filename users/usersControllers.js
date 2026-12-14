const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

// Cuentas de prueba de la demo pública: no se pueden editar, así la demo sigue
// funcionando para la próxima persona que la pruebe.
const CUENTAS_DEMO = ["admin.demo@example.com"];
const ROLES = ["user", "admin"];

exports.registerUser = (req, res) => {
  // "?." evita que el servidor se caiga si falta algún campo (antes daba error 500)
  const nombre = req.body.nombre?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password?.trim();

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: "Datos obligatorios" });
  }
  if (!validator.isEmail(email)) {
    return res.status(400).json({ error: "El email no es válido" });
  }
  if (!validator.isLength(password, { min: 8 })) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres" });
  }
  if (!/^(?=.*[A-Z])(?=.*\d).+$/.test(password)) {
    return res.status(400).json({ error: "La contraseña debe tener al menos una letra mayúscula y un número" });
  }

  // Antes se podía registrar dos veces el mismo email
  db.query("SELECT id FROM usuarios WHERE email = ? LIMIT 1", [email], (err, filas) => {
    if (err) return res.status(500).json({ error: "Error en la base de datos" });
    if (filas.length > 0) return res.status(409).json({ error: "Ya existe una cuenta con ese email" });

    bcrypt.hash(password, 10, (errHash, hash) => {
      if (errHash) return res.status(500).json({ error: "Error al encriptar la contraseña" });

      // Solo un admin llega hasta acá (ver usersRoutes.js); si no manda un rol válido, la cuenta es "user" (personal)
      const role = ROLES.includes(req.body.role) ? req.body.role : "user";
      db.query("INSERT INTO usuarios (nombre, email, contrasena, role) VALUES (?, ?, ?, ?)", [nombre, email, hash, role], (err2, resultado) => {
        if (err2) {
          console.error("Error al guardar el usuario:", err2.message);
          return res.status(500).json({ error: "Error al guardar el usuario en la base" });
        }
        res.status(201).json({ id: resultado.insertId, nombre, email, role });
      });
    });
  });
};

exports.loginUser = (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password?.trim();

  if (!email || !password) {
    return res.status(400).json({ error: "Datos obligatorios" });
  }

  db.query("SELECT * FROM usuarios WHERE email = ?", [email], async (err, results) => {
    if (err) {
      console.error("Error en la consulta SQL:", err.message);
      return res.status(500).json({ error: "Error en la base de datos" });
    }

    // Mismo mensaje si no existe el email o si la contraseña está mal:
    // así no se puede averiguar qué emails tienen cuenta.
    const user = results[0];
    const ok = user && (await bcrypt.compare(password, user.contrasena));
    if (!ok) {
      return res.status(401).json({ error: "Email o contraseña incorrectos" });
    }

    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, email: user.email, role: user.role },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      mensaje: "Login OK",
      token,
      usuario: { id: user.id, nombre: user.nombre, email: user.email, role: user.role },
    });
  });
};

exports.obtenerPerfilPorId = (req, res) => {
  const id = Number(req.params.id);

  // Solo el admin o la misma persona
  if (req.user.role !== "admin" && req.user.id !== id) {
    return res.status(403).json({ error: "No tienes permiso para acceder a este perfil" });
  }

  db.query("SELECT id, nombre, email, role FROM usuarios WHERE id = ?", [id], (err, resultados) => {
    if (err) return res.status(500).json({ error: "Error en la base de datos" });
    if (resultados.length === 0) return res.status(404).json({ error: "Usuario no encontrado" });
    res.status(200).json(resultados[0]);
  });
};

exports.obtenerTodosLosUsuarios = (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "No tienes permiso para acceder a esta información" });
  }

  db.query("SELECT id, nombre, email, role FROM usuarios ORDER BY id", (err, resultados) => {
    if (err) return res.status(500).json({ error: "Error en la base de datos" });
    res.status(200).json(resultados);
  });
};

// PUT /usuarios/:id
exports.actualizarPerfil = (req, res) => {
  const esAdmin = req.user.role === "admin";
  const idParam = Number(req.params.id);

  if (!esAdmin && req.user.id !== idParam) {
    return res.status(403).json({ error: "No tienes permiso para actualizar este perfil" });
  }

  const nombre = req.body.nombre?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const role = req.body.role;

  if (!nombre || !email) return res.status(400).json({ error: "Nombre y email son obligatorios" });
  if (!validator.isEmail(email)) return res.status(400).json({ error: "El email no es válido" });
  if (esAdmin && !ROLES.includes(role)) return res.status(400).json({ error: "Rol inválido" });

  db.query("SELECT id, email, role FROM usuarios WHERE id = ?", [idParam], (err, filas) => {
    if (err) return res.status(500).json({ error: "Error en la base de datos" });
    const actual = filas[0];
    if (!actual) return res.status(404).json({ error: "Usuario no encontrado" });
    if (CUENTAS_DEMO.includes(actual.email)) {
      return res.status(403).json({ error: "Las cuentas de prueba de la demo no se pueden modificar" });
    }

    // Solo un admin puede cambiar roles. Antes cualquier usuario podía mandar role: "admin"
    // al editar su propio perfil y convertirse en administrador.
    const nuevoRol = esAdmin ? role : actual.role;

    db.query("SELECT id FROM usuarios WHERE email = ? AND id <> ? LIMIT 1", [email, idParam], (err2, repetido) => {
      if (err2) return res.status(500).json({ error: "Error en la base de datos" });
      if (repetido.length > 0) return res.status(409).json({ error: "Ya existe una cuenta con ese email" });

      db.query("UPDATE usuarios SET nombre = ?, email = ?, role = ? WHERE id = ?", [nombre, email, nuevoRol, idParam], (err3) => {
        if (err3) return res.status(500).json({ error: "Error en la base de datos" });
        res.status(200).json({ id: idParam, nombre, email, role: nuevoRol });
      });
    });
  });
};
