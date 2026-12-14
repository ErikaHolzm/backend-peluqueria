const express = require("express");
const router = express.Router();
const reservasController = require("../controllers/reservasController");
const authMiddleware = require("../middlewares/authMiddleware");
const soloAdmin = require("../middlewares/soloAdmin");

// Reservar es público (no hace falta cuenta)
router.post("/", reservasController.crearReserva);
// Horarios ocupados de un día (sin datos de los clientes), para que el formulario no los ofrezca
router.get("/horarios", reservasController.horariosDisponibles);

// Ver, modificar y cancelar reservas: solo admin.
// Antes estas rutas eran públicas: cualquiera podía ver nombres, emails y teléfonos de todos los clientes, o borrar reservas.
router.get("/", authMiddleware, soloAdmin, reservasController.obtenerReservas);
router.get("/:id", authMiddleware, soloAdmin, reservasController.obtenerReservasPorId);
router.put("/:id", authMiddleware, soloAdmin, reservasController.modificarReserva);
router.delete("/:id", authMiddleware, soloAdmin, reservasController.eliminarReserva);

module.exports = router;
