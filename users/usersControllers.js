const validator = require("validator");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require("../config/db");

exports.registerUser = (req, res) => {
    let { nombre, email, password } = req.body;
    const regex = /^(?=.*[A-Z])(?=.*\d).+$/;
    const saltRounds = 10;

    nombre = nombre.trim();
    email = email.trim();
    password = password.trim();

    if (!nombre || !email || !password) {
        return res.status(400).json({ error: "Datos obligatorios" });
    }
    if (!regex.test(password)) {
        return res.status(400).json({ error: "La contraseña debe tener al menos una letra mayúscula y un número" });
    }

    if (!validator.isLength(password, { min: 8 })) {
        return res.status(400).json({ error: "la contraseña debe tener al menos 8 caracteres" });
    }

    if (!validator.isEmail(email)) {
        return res.status(400).json({ error: "El email no es válido" });
    }

    // Encriptar contraseña
    bcrypt.hash(password, saltRounds, (err, hash) => {
        if (err) {
            return res.status(500).json({ error: "Error al encriptar la contraseña" });
        }

        const sql = 'INSERT INTO usuarios (nombre, email, contrasena) VALUES (?, ?, ?)';
        db.query(sql, [nombre, email, hash], (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Error al guardar el usuario en la base" });
            }

            res.status(200).json({ mensaje: "Registro OK", nombre, email });
        });
    });
};

exports.loginUser = async (req, res) => {
    console.log("Datos recibidos en login:", req.body);
    try {
        let { email, password } = req.body;
        email = email?.trim();
        password = password?.trim();

        if (!email || !password) {
            return res.status(400).json({ error: "Datos obligatorios" });
        }

        const sql = "SELECT * FROM usuarios WHERE email = ?";
        db.query(sql, [email], async (err, results) => {
            if (err) {
                console.error("Error en la consulta SQL:", err);
                return res.status(500).json({ error: "Error en la base de datos" });
            }

            if (results.length === 0) {
                return res.status(401).json({ error: "Usuario no encontrado" });
            }

            const user = results[0];
            console.log("Usuario obtenido en login:", user);

            const isMatch = await bcrypt.compare(password, user.contrasena);

            if (!isMatch) {
                return res.status(401).json({ error: "Contraseña incorrecta" });
            }

            const token = jwt.sign(
                { id: user.id, nombre: user.nombre, email: user.email, role: user.role },
                process.env.SECRET_KEY,
                { expiresIn: "1h" }
            );

            // Enviamos token + datos (sin contraseña)
            return res.status(200).json({
                mensaje: "Login OK",
                token,
                usuario: {
                    id: user.id,
                    nombre: user.nombre,
                    email: user.email,
                    role: user.role
                }
            });
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Error del servidor" });
    }
};
exports.obtenerPerfilPorId = (req, res) => {
    const roleUser = req.user.role;
    const id = Number(req.params.id);
    const idUser = req.user.id;


        // Permitir solo si es admin o si es el mismo usuario
        if (roleUser !== 'admin' && idUser !== id) {
            return res.status(403).json({ error: 'No tienes permiso para acceder a este perfil' });
        }
  
    const sql = "SELECT id, nombre, email, role FROM usuarios WHERE id = ?";
  
    db.query(sql, [id], (err, resultados) => {
      if (err) {
        console.error("Error al obtener usuario:", err);
        return res.status(500).json({ error: "Error en la base de datos" });
      }
      if (resultados.length === 0) {
        return res.status(404).json({ error: "Usuario no encontrado" });
      }
  
      res.status(200).json(resultados[0]);
    });
  };
  
  exports.obtenerTodosLosUsuarios = (req, res) => {
    const roleUser = req.user.role;
  
    if (roleUser !== 'admin') {
      return res.status(403).json({ error: 'No tienes permiso para acceder a esta información' });
    }
  
    const sql = "SELECT id, nombre, email, role FROM usuarios";
  
    db.query(sql, (err, resultados) => {
      if (err) {
        console.error("Error al obtener usuarios:", err);
        return res.status(500).json({ error: "Error en la base de datos" });
      }
  
      res.status(200).json(resultados);
    });
  };
  
  

// PUT /usuarios/:id
exports.actualizarPerfil = (req, res) => {
    const roleUser = req.user.role;
    const idUser = req.user.id;
    const idParam = Number(req.params.id); // toma id desde params
  
    let { nombre, email, role } = req.body;
  
    // Validaciones...
    // Permisos: admin puede actualizar cualquiera, user solo su propio perfil
    if (roleUser !== 'admin' && idUser !== idParam) {
      return res.status(403).json({ error: 'No tienes permiso para actualizar este perfil' });
    }
  
    // Validar campos, email, role si lo permites actualizar, etc.
  
    // UPDATE usuarios SET nombre=?, email=?, role=? WHERE id=?
    const sqlUpdate = 'UPDATE usuarios SET nombre = ?, email = ?, role = ? WHERE id = ?';
    db.query(sqlUpdate, [nombre, email, role, idParam], (err, result) => {
      if (err) {
        return res.status(500).json({ error: 'Error en la base de datos' });
      }
      // Devuelve el usuario actualizado para actualizar frontend
      res.status(200).json({ id: idParam, nombre, email, role });
    });
  };
  