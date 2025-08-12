const validator = require("validator");
const db = require("../config/db");

exports.enviarMensajeContacto = (req, res) => {
    let { nombre, email, mensaje } = req.body;

    // Limpiar espacios
    nombre = nombre?.trim();
    email = email?.trim();
    mensaje = mensaje?.trim();

    // Validaciones básicas
    if (!nombre || !email || !mensaje) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    if (!validator.isEmail(email)) {
        return res.status(400).json({ error: "Email no válido" });
    }

    if (!validator.isLength(mensaje, { min: 10 })) {
        return res.status(400).json({ error: "El mensaje debe tener al menos 10 caracteres" });
    }

    // Guardar en la base de datos
    const sql = "INSERT INTO contacto (nombre, email, mensaje) VALUES (?, ?, ?)";
    db.query(sql, [nombre, email, mensaje], (err) => {
        if (err) {
            console.error("Error guardando mensaje de contacto:", err);
            return res.status(500).json({ error: "Error en la base de datos" });
        }

        res.status(200).json({ mensaje: "Mensaje enviado correctamente" });
    });
};
