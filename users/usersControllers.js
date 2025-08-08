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

        const isMatch = await bcrypt.compare(password, user.contrasena);

        if (!isMatch) {
         return res.status(401).json({ error: "Contraseña incorrecta" });
        }

        const token = jwt.sign(
            { id: user.id, nombre: user.nombre, email: user.email },
            process.env.SECRET_KEY,
            { expiresIn: "1h" }
        );

        return res.status(200).json({ mensaje: "Login OK", token });
        });
      
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Error del servidor" });
    }
  };
  exports.obtenerPerfilUsuario = (req, res) => {
    const idParam = Number(req.params.id);
    const idUser = req.user.id;
  
    if (idUser !== idParam) {
      return res.status(403).json({ mensaje: 'No tienes permisos para acceder al perfil' });
    }
  
    const sql = "SELECT id, nombre, email FROM usuarios WHERE id = ?";
  
    db.query(sql, [idParam], (err, resultados) => {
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
  
