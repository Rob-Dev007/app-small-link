import { z } from 'zod';

// Comprueba las variables de entorno al arrancar (fail-fast).
// Si falta algo imprescindible, el servidor no arranca y lo dice en el log del despliegue,
// en vez de arrancar "bien" y fallar en la primera petición que la necesite.
// Render mantiene la versión anterior si la nueva no llega a arrancar.

const urlConProtocolo = (protocolos) => z.string().trim().refine((valor) => {
    try {
        return protocolos.includes(new URL(valor).protocol);
    } catch {
        return false;
    }
});

const booleano = (porDefecto) => z.enum(['true', 'false']).default(porDefecto).transform((v) => v === 'true');

// Sin estas el servidor no puede funcionar: su ausencia detiene el arranque
const obligatorias = z.object({
    // Solo el esquema: new URL no admite varios hosts ("mongodb://h1:27017,h2:27017/db"),
    // que es una URI válida. El driver valida el resto al conectar.
    MONGODB_URI: z.string().trim().regex(/^mongodb(\+srv)?:\/\/\S+$/),
    JWT_SECRET: z.string().min(1),
    URL_FRONTEND: urlConProtocolo(['http:', 'https:']),
    PORT: z.coerce.number().int().positive().default(4000),
});

// El email es opcional: una configuración incompleta solo genera avisos
const email = z.object({
    EMAIL_ENABLED: booleano('false'),
    EMAIL_PROVIDER: z.string().optional(),
    // true = los emails van a la bandeja de pruebas de Mailtrap y no llegan al destinatario
    EMAIL_SANDBOX: booleano('true'),
    MAILTRAP_API_KEY: z.string().optional(),
    MAILTRAP_INBOX_ID: z.string().optional(),
    EMAIL_FROM_ADDRESS: z.string().optional(),
});

// Devuelve los avisos (no detienen el arranque) o lanza un Error con lo que falta
export const validarEntorno = (entorno = process.env) => {
    const resultado = obligatorias.safeParse(entorno);
    if (!resultado.success) {
        const variables = [...new Set(resultado.error.issues.map((i) => i.path.join('.')))];
        throw new Error(`Variables de entorno ausentes o no válidas: ${variables.join(', ')}`);
    }

    const avisos = [];
    // Solo la longitud: el valor nunca se escribe en el log
    if (resultado.data.JWT_SECRET.length < 32) {
        avisos.push('JWT_SECRET tiene menos de 32 caracteres: usa un secreto largo y aleatorio');
    }

    const correo = email.safeParse(entorno);
    if (!correo.success) {
        avisos.push('La configuración del email no es válida: EMAIL_ENABLED y EMAIL_SANDBOX deben ser "true" o "false"');
    } else if (correo.data.EMAIL_ENABLED) {
        const { EMAIL_PROVIDER, MAILTRAP_API_KEY, MAILTRAP_INBOX_ID, EMAIL_FROM_ADDRESS, EMAIL_SANDBOX } = correo.data;
        const faltan = [
            EMAIL_PROVIDER !== 'mailtrap' && 'EMAIL_PROVIDER=mailtrap',
            !MAILTRAP_API_KEY && 'MAILTRAP_API_KEY',
            !EMAIL_FROM_ADDRESS && 'EMAIL_FROM_ADDRESS',
            EMAIL_SANDBOX && !MAILTRAP_INBOX_ID && 'MAILTRAP_INBOX_ID',
        ].filter(Boolean);
        if (faltan.length) avisos.push(`Email activado pero falta: ${faltan.join(', ')}. Los emails fallarán.`);
    }

    return { avisos, puerto: resultado.data.PORT };
};
