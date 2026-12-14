const mysql = require("mysql");

// Pool de conexiones: en la nube (Vercel) cada pedido puede llegar a una instancia nueva,
// y una sola conexión fija se cortaba. En TiDB Cloud la conexión va cifrada por el puerto 4000.
const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  connectionLimit: 5,
  timezone: "-03:00",
  dateStrings: true, // fechas como "2026-12-20", sin correrse un día por la zona horaria
});

// Hora de Uruguay para CURDATE() y NOW(): el servidor de la nube está en UTC
db.on("connection", (conexion) => {
  conexion.query("SET time_zone = '-03:00'");
});

module.exports = db;
