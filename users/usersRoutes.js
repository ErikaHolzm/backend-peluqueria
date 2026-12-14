const express = require("express");
const router = express.Router();
const usersControllers = require("../users/usersControllers");
const authMiddleware = require('../middlewares/authMiddleware');
const soloAdmin = require('../middlewares/soloAdmin');


// Las cuentas son solo para el personal del local: las crea un administrador.
// Los clientes reservan sin cuenta, así que ya no hay registro público.
router.post("/register", authMiddleware, soloAdmin, usersControllers.registerUser);
router.post('/login', usersControllers.loginUser);

router.get('/:id', authMiddleware, usersControllers.obtenerPerfilPorId);
router.get('/', authMiddleware, usersControllers.obtenerTodosLosUsuarios);  // debe ir al final
router.put('/:id', authMiddleware, usersControllers.actualizarPerfil);

module.exports = router;

  