const express = require("express");
const router = express.Router();
const reservasController = require("../controllers/reservasController");
const authMiddleware = require("../middlewares/authMiddleware");

// Reservar es público (no hace falta cuenta)
router.post("/", reservasController.crearReserva);
// Horarios ocupados de un día (sin datos de los clientes), para que el formulario no los ofrezca
router.get("/horarios", reservasController.horariosDisponibles);

// Ver, modificar y cancelar reservas: solo el personal con sesión iniciada (admin o personal).
// Las cuentas las crea un admin, así que tener sesión ya significa ser parte del equipo.
// Antes estas rutas eran públicas: cualquiera podía ver nombres, emails y teléfonos de todos los clientes, o borrar reservas.
router.get("/", authMiddleware, reservasController.obtenerReservas);
router.get("/:id", authMiddleware, reservasController.obtenerReservasPorId);
router.put("/:id", authMiddleware, reservasController.modificarReserva);
router.delete("/:id", authMiddleware, reservasController.eliminarReserva);

module.exports = router;
