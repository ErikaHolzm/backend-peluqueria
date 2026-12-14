// Se usa después de authMiddleware: deja pasar solo a quienes tienen rol admin.
const soloAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Solo un administrador puede hacer esto" });
  }
  next();
};

module.exports = soloAdmin;
