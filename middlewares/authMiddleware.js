const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  // El token se espera en el header Authorization con formato: "Bearer TOKEN"
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'No hay token, acceso denegado' });
  }

  // Extraemos el token (quitamos 'Bearer ')
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token malformado, acceso denegado' });
  }

  try {
    // Verificamos el token con la clave secreta
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    // Guardamos la info del usuario decodificada para usar en la ruta
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

module.exports = authMiddleware;
