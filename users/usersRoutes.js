const express = require("express");
const router = express.Router();
const usersControllers = require("../users/usersControllers");
const authMiddleware = require('../middlewares/authMiddleware');

router.post("/register", usersControllers.registerUser);
router.post('/login', usersControllers.loginUser);

router.get('/perfil', authMiddleware, (req, res) => {
    // req.user viene del token decodificado
    res.json({ mensaje: 'Ruta protegida OK', usuario: req.user });
});

router.get('/perfil/:id', authMiddleware, usersControllers.obtenerPerfilUsuario);
  

module.exports = router;

  