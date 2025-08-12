const nodemailer = require("nodemailer");

// Configurar el transporter con Gmail y datos del .env
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,    // tu email gmail
    pass: process.env.GMAIL_PASS     // tu contraseña o app password
  }
});

/**
 * Envía un email de confirmación de reserva.
 * @param {Object} reserva - Datos de la reserva.
 * @param {string} reserva.nombre - Nombre del cliente.
 * @param {string} reserva.email - Email del cliente.
 * @param {string} reserva.fecha - Fecha de la reserva.
 */
function enviarEmailConfirmacion(reserva) {
  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: reserva.email,
    subject: "Reserva Confirmada",
    text: `Hola ${reserva.nombre}, tu reserva para el día ${reserva.fecha} fue realizada con éxito.`,
    html: `<p>Hola <strong>${reserva.nombre}</strong>,</p><p>Tu reserva para el día <strong>${reserva.fecha}</strong> fue realizada con éxito.</p>`
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      return console.error("Error enviando email:", error);
    }
    console.log("Email enviado:", info.response);
  });
}

module.exports = { enviarEmailConfirmacion };
