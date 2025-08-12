const express = require("express");
const router = express.Router();
const usersControllers = require("../users/usersControllers");
const authMiddleware = require('../middlewares/authMiddleware');

console.log('authMiddleware es:', typeof authMiddleware); // Debe mostrar "function"
console.log('usersControllers.obtenerTodosLosUsuarios es:', typeof usersControllers.obtenerTodosLosUsuarios); // Debe mostrar "function"

// Ahora define tus rutas
router.post("/register", usersControllers.registerUser);
router.post('/login', usersControllers.loginUser);

router.get('/:id', authMiddleware, usersControllers.obtenerPerfilPorId);
router.get('/', authMiddleware, usersControllers.obtenerTodosLosUsuarios);  // debe ir al final
router.put('/:id', authMiddleware, usersControllers.actualizarPerfil);

module.exports = router;

  