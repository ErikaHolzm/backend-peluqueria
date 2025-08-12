const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require('dotenv').config();
const contactoRoutes = require("./routes/contactoRoutes");


const reservasRoutes = require("./routes/reservas");
const usersRoutes = require("./users/usersRoutes");

const app = express();
const port = process.env.PORT || 3001;


app.use(cors());
app.use(bodyParser.json());

app.use("/reservas", reservasRoutes);
app.use("/usuarios", usersRoutes);
app.use(contactoRoutes);


app.listen(port, () => {
  console.log(`Servidor backend corriendo en http://localhost:${port}`);

  console.log("Puerto:", process.env.PORT);
console.log("Host DB:", process.env.DB_HOST);
console.log("Usuario DB:", process.env.DB_USER);
console.log("Nombre DB:", process.env.DB_NAME);
console.log("JWT Secret:", process.env.SECRET_KEY ? "OK" : "NO definido");

});
