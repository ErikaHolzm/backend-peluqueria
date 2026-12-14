const nodemailer = require("nodemailer");

// Si no hay cuenta de Gmail configurada (por ejemplo en la demo pública), no se envían emails:
// la reserva se guarda igual y el administrador la ve en el panel, marcada como nueva.
const configurado = Boolean(process.env.GMAIL_USER && process.env.GMAIL_PASS);

const transporter = configurado
  ? nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_PASS },
    })
  : null;

function enviar(opciones) {
  if (!transporter) return;
  transporter.sendMail({ from: process.env.GMAIL_USER, ...opciones }, (error) => {
    if (error) console.error("Error enviando email:", error.message);
  });
}

/**
 * Envía un email de confirmación al cliente.
 * @param {{ nombre: string, email: string, servicio: string, fecha: string, hora: string }} reserva
 */
function enviarEmailConfirmacion(reserva) {
  enviar({
    to: reserva.email,
    subject: "Reserva confirmada",
    text: `Hola ${reserva.nombre}, tu reserva de ${reserva.servicio} para el día ${reserva.fecha} a las ${reserva.hora} fue realizada con éxito.`,
  });
}

/**
 * Avisa a la dueña del local que entró una reserva nueva (a la dirección de EMAIL_DUENA).
 * @param {{ nombre: string, email: string, telefono: string, servicio: string, fecha: string, hora: string }} reserva
 */
function avisarNuevaReserva(reserva) {
  if (!process.env.EMAIL_DUENA) return;
  enviar({
    to: process.env.EMAIL_DUENA,
    subject: `Nueva reserva: ${reserva.servicio} el ${reserva.fecha} a las ${reserva.hora}`,
    text:
      `Entró una reserva nueva.\n\n` +
      `Cliente: ${reserva.nombre}\nTeléfono: ${reserva.telefono}\nEmail: ${reserva.email}\n` +
      `Servicio: ${reserva.servicio}\nDía: ${reserva.fecha} a las ${reserva.hora}\n\n` +
      `Podés verla y cancelarla desde el panel de administración.`,
  });
}

module.exports = { enviarEmailConfirmacion, avisarNuevaReserva };
