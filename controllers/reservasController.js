const db = require("../config/db");
const { enviarEmailConfirmacion } = require("../services/emailService");

exports.crearReserva = (req, res) => {
  const { nombre, email, servicio, fecha, hora, telefono } = req.body;

  const sql = "INSERT INTO reservas (nombre, email, servicio, fecha, hora, telefono) VALUES (?, ?, ?, ?, ?, ?)";
  db.query(sql, [nombre, email, servicio, fecha, hora, telefono], (err, result) => {
    if (err) {
      console.error("Error al insertar reserva:", err);
      res.status(500).send("Error al guardar la reserva");
    } else {

        // Enviar email de confirmación
        enviarEmailConfirmacion({ nombre, email, fecha });


      res.status(200).send("Reserva guardada con éxito");
    }
  });
};

exports.obtenerReservas = (req, res) => {
    const sql = "SELECT * FROM reservas";
    db.query(sql, (err, resultados) => {
      if (err) {
        console.error("Error al obtener reservas:", err);
        res.status(500).send("Error al obtener las reservas");
      } else {
        res.status(200).json(resultados); 
      }
    });
  };
  exports.obtenerReservasPorId = (req, res) => {
    const id = req.params.id;
    const sql = "SELECT * FROM reservas WHERE id = ?";
    db.query(sql, id, (err, resultados) => {
        if (err) {
            console.error("Error al obtener reserva por id:", err)
            res.status(404).send("Error al obtener la reserva")
            } else {
                res.status(200).json(resultados);
                }
        });
};
    exports.modificarReserva = (req, res) => {
        const id = req.params.id;
        console.log("ID recibido:", id);
        const { nombre, servicio, fecha, hora, telefono } = req.body;
        const sql =  "UPDATE reservas SET nombre = ?, servicio = ?, fecha = ?, hora = ?, telefono = ? WHERE id = ?";
 
        db.query(sql, [nombre, servicio, fecha, hora, telefono, id], (err, resultados) => {
            if (err) {
                console.error("Error al modificar la reserva:", err);
                res.status(500).send("Error al modificar la reserva");
            } else {
             res.status(200).send("Reserva modificada con éxito"); 
        }
        });
};
    exports.eliminarReserva = (req, res) => {
        const id = req.params.id;
        const sql = "UPDATE reservas SET activo = 0 WHERE id = ?";
        db.query(sql, [id], (err, resultados) => {
        if (err) {
            console.error("Error al eliminar reserva", err);
            res.status(500).send("Error al eliminar la reserva");
        } else {
            res.status(200).json(resultados); 
        }
        });
    };
    