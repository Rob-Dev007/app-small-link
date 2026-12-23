import Nodemailer from "nodemailer";
import { MailtrapTransport } from "mailtrap";

// EMAIL_SANDBOX=true (por defecto): Mailtrap guarda los emails en su bandeja de pruebas
// y no llegan a nadie. Con un dominio propio verificado, EMAIL_SANDBOX=false los envía de verdad.
const enSandbox = () => process.env.EMAIL_SANDBOX !== 'false';

// Un solo transporte por configuración, en vez de uno nuevo en cada email
let transporte;
let claveTransporte;
const obtenerTransporte = () => {
    const sandbox = enSandbox();
    const clave = `${sandbox}:${process.env.MAILTRAP_API_KEY}:${process.env.MAILTRAP_INBOX_ID}`;
    if (!transporte || clave !== claveTransporte) {
        transporte = Nodemailer.createTransport(MailtrapTransport({
            token: process.env.MAILTRAP_API_KEY,
            ...(sandbox && { sandbox: true, testInboxId: process.env.MAILTRAP_INBOX_ID }),
        }));
        claveTransporte = clave;
    }
    return transporte;
};

const sendEmail = async ({ to, subject, text, html, category }) => {
    if (process.env.EMAIL_ENABLED !== "true") {
        console.log('Servicio de email no disponible');
        return;
    }
    if (process.env.EMAIL_PROVIDER !== "mailtrap") {
        throw new Error(`Proveedor de email no soportado: ${process.env.EMAIL_PROVIDER}`);
    }

    try {
        const info = await obtenerTransporte().sendMail({
            from: { address: process.env.EMAIL_FROM_ADDRESS, name: process.env.EMAIL_FROM_NAME },
            to,
            subject,
            text,
            html,
            category: category || 'App email',
        });
        console.log('Email enviado', info.messageId);
        return info;
    } catch (error) {
        // Se conserva el error original (cause) para poder diagnosticarlo en el log
        throw new Error('Fallo al enviar el email', { cause: error });
    }
};

export default sendEmail;
