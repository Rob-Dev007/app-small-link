import sendEmail from './sendEmail.js';
import escapeHtml from './escapeHtml.js';

// Alguien intentó registrarse con un correo que ya tiene cuenta confirmada.
// La web responde igual que a un registro nuevo (no revela qué correos existen),
// así que el aviso llega solo al dueño del correo.
const cuentaExistenteEmail = async ({ nombres, apellidos, correo }) => {
    const enlace = `${process.env.URL_FRONTEND}/olvide-password`;

    const html = `
        <p>Hola ${escapeHtml(nombres)} ${escapeHtml(apellidos)}:</p>
        <p>Alguien ha intentado crear una cuenta en Small-Link con este correo, pero ya tienes una.</p>
        <p>Si fuiste tú y no recuerdas la contraseña, puedes <a href="${enlace}">crear una nueva</a>.</p>
        <p>Si no fuiste tú, ignora este mensaje: tu cuenta no ha cambiado.</p>
    `;
    const text = `Hola ${nombres} ${apellidos}:
Alguien ha intentado crear una cuenta en Small-Link con este correo, pero ya tienes una.
Si fuiste tú y no recuerdas la contraseña, crea una nueva aquí: ${enlace}
Si no fuiste tú, ignora este mensaje: tu cuenta no ha cambiado.`;

    await sendEmail({ to: correo, subject: 'Ya tienes una cuenta en Small-Link', html, text, category: 'Registro' });
};

export default cuentaExistenteEmail;
