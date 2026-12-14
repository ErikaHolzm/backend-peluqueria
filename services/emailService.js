const nodemailer = require("nodemailer");

// Si no hay cuenta de Gmail configurada (por ejemplo en la demo pública), no se envían emails:
// la reserva se guarda igual.
const configurado = Boolean(process.env.GMAIL_USER && process.env.GMAIL_PASS);

const transporter = configurado
  ? nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_PASS },
    })
  : null;

/**
 * Envía un email de confirmación de reserva.
 * @param {{ nombre: string, email: string, fecha: string, hora: string }} reserva
 */
function enviarEmailConfirmacion(reserva) {
  if (!transporter) return;

  transporter.sendMail(
    {
      from: process.env.GMAIL_USER,
      to: reserva.email,
      subject: "Reserva confirmada",
      text: `Hola ${reserva.nombre}, tu reserva para el día ${reserva.fecha} a las ${reserva.hora} fue realizada con éxito.`,
    },
    (error) => {
      if (error) console.error("Error enviando email:", error.message);
    }
  );
}

module.exports = { enviarEmailConfirmacion };
