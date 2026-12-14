# Corte&Estilo — Backend

API REST del [sitio de reservas de la peluquería](https://github.com/ErikaHolzm/peluqueria): turnos, usuarios con roles y mensajes de contacto.

**[Demo en línea](https://peluqueria-theta.vercel.app)** · API: `https://backend-peluqueria-six.vercel.app`

## Tecnologías

Node.js, Express, MySQL, JWT, bcrypt, validator y Nodemailer (email de confirmación de la reserva). En la demo, la base está en TiDB Cloud (compatible con MySQL) y la API en Vercel; la demo no envía emails.

## Reglas de las reservas

Las valida el servidor (no alcanza con validar en el formulario, porque a la API se le puede pegar directo):

- Todos los campos obligatorios, email y teléfono válidos y servicio de la lista.
- Ni fechas ni horas pasadas (hora de Uruguay), ni domingos.
- Turnos cada 30 minutos de 9:00 a 18:00, y uno solo por horario (409 si ya está tomado).
- Cancelar es una baja lógica: la reserva queda guardada y el turno se libera.

## Cuentas y avisos

- Los clientes reservan sin cuenta. Las cuentas son solo del personal y las crea un administrador (no hay registro público).
- Con cada reserva se envía un email de confirmación al cliente y un aviso a la dueña (`EMAIL_DUENA`), si hay una cuenta de Gmail configurada. En la demo no se envían emails: el panel marca las reservas nuevas.

## Endpoints

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/reservas` | público |
| GET | `/reservas/horarios?fecha=AAAA-MM-DD` | público (solo horarios, sin datos de clientes) |
| GET / PUT / DELETE | `/reservas`, `/reservas/:id` | personal con sesión |
| POST | `/usuarios/login` | público |
| POST | `/usuarios/register` | admin (crea cuentas del personal, con rol) |
| GET / PUT | `/usuarios/:id` | la misma persona o admin |
| GET | `/usuarios` | admin |
| POST | `/contacto` | público |

## Cómo correrlo

```bash
npm install
npm start          # http://localhost:3001
```

Variables en `.env`: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_SSL` (`true` en la nube), `SECRET_KEY`, y opcionalmente `GMAIL_USER`, `GMAIL_PASS` y `EMAIL_DUENA` para enviar emails.

## Hallazgos de pruebas

| Caso probado | Resultado | Estado |
| --- | --- | --- |
| `GET /reservas` sin iniciar sesión | Devolvía nombre, email y teléfono de todos los clientes | Corregido: solo admin (401 / 403) |
| `DELETE /reservas/:id` sin iniciar sesión | Cualquiera podía cancelar reservas ajenas | Corregido: solo admin |
| Un usuario común edita su perfil mandando `role: "admin"` | Se convertía en administrador | Corregido: solo un admin cambia roles |
| Registrarse dos veces con el mismo email | Se creaban dos cuentas | Corregido: 409 y email único en la base |
| Registro sin campos | El servidor se caía con error 500 | Corregido: 400 con mensaje |
| Login con email inexistente | Decía «Usuario no encontrado», lo que deja averiguar qué emails tienen cuenta | Corregido: mismo mensaje para los dos casos |
| Login | Se escribía en los logs el usuario completo, con el hash de la contraseña | Corregido |
| Reservas: hora, domingo, fecha pasada y turno repetido | El servidor aceptaba todo | Corregido: ver reglas arriba |
| Conexión en la nube | Una sola conexión fija se cortaba entre pedidos | Corregido: pool de conexiones con SSL |
