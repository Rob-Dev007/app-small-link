import sendEmail from './sendEmail.js';
import escapeHtml from './escapeHtml.js';

const registroEmail = async ({ nombres, apellidos, correo, token }) => {

  const subject = "Comprueba tu cuenta en small link app";

  const html = `
          <p>Hola ${escapeHtml(nombres)} ${escapeHtml(apellidos)}, este es el sistema de <b>small link app</b></p>
          <p>
            Para registrar tu cuenta, ingresa al siguiente enlace:
            <a href="${process.env.URL_FRONTEND}/confirmar/${token}">
              Registrar cuenta
            </a>
          </p>
          <p>Si no te registraste, ignora este mensaje.</p>
          `

  const text = `
          Hola ${nombres} ${apellidos}

          Para registrar tu cuenta en small-link App, visita el siguiente enlace:

          ${process.env.URL_FRONTEND}/confirmar/${token}

          Si tu no te registraste, ignora este mensaje.
  `
  
  await sendEmail({
    to: correo,
    subject,
    html,
    text, 
    category: "Registro"
  })   
};

export default registroEmail;