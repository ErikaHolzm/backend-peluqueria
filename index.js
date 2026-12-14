const express = require("express");
const cors = require("cors");
require("dotenv").config();

const contactoRoutes = require("./routes/contactoRoutes");
const reservasRoutes = require("./routes/reservas");
const usersRoutes = require("./users/usersRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ mensaje: "API de la peluquería funcionando" });
});

app.use("/reservas", reservasRoutes);
app.use("/usuarios", usersRoutes);
app.use(contactoRoutes);

// En local se levanta el servidor; en Vercel se exporta la app y Vercel la ejecuta.
if (require.main === module) {
  const port = process.env.PORT || 3001;
  app.listen(port, () => {
    console.log(`Servidor backend corriendo en http://localhost:${port}`);
  });
}

module.exports = app;
