const validator = require("validator");
const db = require("../config/db");
const { enviarEmailConfirmacion, avisarNuevaReserva } = require("../services/emailService");

// Reglas del local (las mismas que se muestran en Contacto): lunes a sábado de 9:00 a 18:00,
// turnos cada 30 minutos (el último empieza 17:30).
// Los mismos nombres que muestra el sitio (src/datos/servicios.js en el frontend)
const SERVICIOS = ["Corte", "Corte y secado", "Lavado y secado", "Peinado", "Coloración", "Luces", "Peinado de novia"];
const HORARIOS = [];
for (let h = 9; h < 18; h++) {
  HORARIOS.push(`${String(h).padStart(2, "0")}:00`, `${String(h).padStart(2, "0")}:30`);
}

// Fecha de hoy en Uruguay, como "2026-12-20"
const hoyEnUruguay = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Montevideo" });

// Hora actual en Uruguay, como "14:05"
const horaEnUruguay = () =>
  new Date().toLocaleTimeString("en-GB", { timeZone: "America/Montevideo", hour: "2-digit", minute: "2-digit" });

/** Devuelve el primer error encontrado en los datos de la reserva, o null si están bien. */
function validarReserva({ nombre, email, servicio, fecha, hora, telefono }) {
  if (!nombre || !email || !servicio || !fecha || !hora || !telefono) return "Completá todos los campos";
  if (!validator.isEmail(email)) return "El email no es válido";
  if (!/^[0-9 +()-]{6,20}$/.test(telefono)) return "El teléfono no es válido";
  if (!SERVICIOS.includes(servicio)) return "Elegí un servicio de la lista";
  if (!validator.isDate(fecha, { format: "YYYY-MM-DD", strictMode: true })) return "La fecha no es válida";
  if (fecha < hoyEnUruguay()) return "No se puede reservar en una fecha pasada";
  if (new Date(`${fecha}T12:00:00Z`).getUTCDay() === 0) return "Los domingos el local está cerrado";
  if (!HORARIOS.includes(hora)) return "El horario es de 9:00 a 18:00, con turnos cada 30 minutos";
  if (fecha === hoyEnUruguay() && hora <= horaEnUruguay()) return "Ese horario de hoy ya pasó, elegí otro";
  return null;
}

exports.horariosDisponibles = (req, res) => {
  const { fecha } = req.query;
  if (!validator.isDate(fecha || "", { format: "YYYY-MM-DD", strictMode: true })) {
    return res.status(400).json({ error: "La fecha no es válida" });
  }
  db.query("SELECT TIME_FORMAT(hora, '%H:%i') AS hora FROM reservas WHERE fecha = ? AND activo = 1", [fecha], (err, filas) => {
    if (err) {
      console.error("Error al consultar horarios:", err.message);
      return res.status(500).json({ error: "Error al consultar los horarios" });
    }
    const ocupados = new Set(filas.map((f) => f.hora));
    res.json({ horarios: HORARIOS, ocupados: [...ocupados] });
  });
};

exports.crearReserva = (req, res) => {
  const datos = {
    nombre: req.body.nombre?.trim(),
    email: req.body.email?.trim().toLowerCase(),
    servicio: req.body.servicio,
    fecha: req.body.fecha,
    hora: req.body.hora?.slice(0, 5),
    telefono: req.body.telefono?.trim(),
  };

  const error = validarReserva(datos);
  if (error) return res.status(400).json({ error });

  // Un turno por horario: si ya hay una reserva activa ese día a esa hora, no se puede tomar
  db.query("SELECT id FROM reservas WHERE fecha = ? AND hora = ? AND activo = 1 LIMIT 1", [datos.fecha, datos.hora], (err, filas) => {
    if (err) {
      console.error("Error al verificar el horario:", err.message);
      return res.status(500).json({ error: "Error al guardar la reserva" });
    }
    if (filas.length > 0) {
      return res.status(409).json({ error: "Ese horario ya está reservado, elegí otro" });
    }

    const sql = "INSERT INTO reservas (nombre, email, servicio, fecha, hora, telefono) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(sql, [datos.nombre, datos.email, datos.servicio, datos.fecha, datos.hora, datos.telefono], (err2, result) => {
      if (err2) {
        console.error("Error al insertar reserva:", err2.message);
        return res.status(500).json({ error: "Error al guardar la reserva" });
      }
      enviarEmailConfirmacion(datos);
      avisarNuevaReserva(datos);
      res.status(201).json({ mensaje: "Reserva guardada con éxito", id: result.insertId });
    });
  });
};

// Solo las reservas activas, de la más próxima a la más lejana
exports.obtenerReservas = (req, res) => {
  const sql =
    "SELECT id, nombre, email, telefono, servicio, fecha, TIME_FORMAT(hora, '%H:%i') AS hora FROM reservas WHERE activo = 1 ORDER BY fecha, hora";
  db.query(sql, (err, resultados) => {
    if (err) {
      console.error("Error al obtener reservas:", err.message);
      return res.status(500).json({ error: "Error al obtener las reservas" });
    }
    res.status(200).json(resultados);
  });
};

exports.obtenerReservasPorId = (req, res) => {
  db.query("SELECT * FROM reservas WHERE id = ? AND activo = 1", [req.params.id], (err, resultados) => {
    if (err) {
      console.error("Error al obtener reserva por id:", err.message);
      return res.status(500).json({ error: "Error al obtener la reserva" });
    }
    if (resultados.length === 0) return res.status(404).json({ error: "Reserva no encontrada" });
    res.status(200).json(resultados[0]);
  });
};

exports.modificarReserva = (req, res) => {
  const id = req.params.id;
  const datos = {
    nombre: req.body.nombre?.trim(),
    email: req.body.email?.trim().toLowerCase(),
    servicio: req.body.servicio,
    fecha: req.body.fecha,
    hora: req.body.hora?.slice(0, 5),
    telefono: req.body.telefono?.trim(),
  };
  const error = validarReserva(datos);
  if (error) return res.status(400).json({ error });

  db.query(
    "SELECT id FROM reservas WHERE fecha = ? AND hora = ? AND activo = 1 AND id <> ? LIMIT 1",
    [datos.fecha, datos.hora, id],
    (err, filas) => {
      if (err) return res.status(500).json({ error: "Error al modificar la reserva" });
      if (filas.length > 0) return res.status(409).json({ error: "Ese horario ya está reservado, elegí otro" });

      const sql = "UPDATE reservas SET nombre = ?, email = ?, servicio = ?, fecha = ?, hora = ?, telefono = ? WHERE id = ? AND activo = 1";
      db.query(sql, [datos.nombre, datos.email, datos.servicio, datos.fecha, datos.hora, datos.telefono, id], (err2, r) => {
        if (err2) {
          console.error("Error al modificar la reserva:", err2.message);
          return res.status(500).json({ error: "Error al modificar la reserva" });
        }
        if (r.affectedRows === 0) return res.status(404).json({ error: "Reserva no encontrada" });
        res.status(200).json({ mensaje: "Reserva modificada con éxito" });
      });
    }
  );
};

// Baja lógica: la reserva queda guardada como cancelada (activo = 0) y el horario se libera
exports.eliminarReserva = (req, res) => {
  db.query("UPDATE reservas SET activo = 0 WHERE id = ? AND activo = 1", [req.params.id], (err, r) => {
    if (err) {
      console.error("Error al cancelar la reserva:", err.message);
      return res.status(500).json({ error: "Error al cancelar la reserva" });
    }
    if (r.affectedRows === 0) return res.status(404).json({ error: "Reserva no encontrada" });
    res.status(200).json({ mensaje: "Reserva cancelada" });
  });
};
