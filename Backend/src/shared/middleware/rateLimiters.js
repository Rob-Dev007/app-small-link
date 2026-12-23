import rateLimit from 'express-rate-limit';

const opcionesBase = {
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    // En los tests se desactivan, salvo en el test que comprueba el propio límite
    skip: () => process.env.NODE_ENV === 'test' && process.env.RATE_LIMIT !== 'on',
};

// Login: solo cuentan los intentos fallidos, así un usuario que entra bien no se bloquea
export const loginLimiter = rateLimit({
    ...opcionesBase,
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { msg: 'Demasiados intentos, inténtalo de nuevo en 15 minutos' },
});

// Recuperación y cambio de contraseña: frena la fuerza bruta y el envío masivo de emails
export const authLimiter = rateLimit({
    ...opcionesBase,
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { msg: 'Demasiados intentos, inténtalo de nuevo en 15 minutos' },
});

// Registro de usuarios
export const registroLimiter = rateLimit({
    ...opcionesBase,
    windowMs: 60 * 60 * 1000,
    limit: 5,
    message: { msg: 'Demasiados registros desde esta conexión, inténtalo más tarde' },
});

// Acortador público sin login: evita que llenen la base de datos
export const publicShortenLimiter = rateLimit({
    ...opcionesBase,
    windowMs: 60 * 60 * 1000,
    limit: 20,
    message: { msg: 'Has alcanzado el límite de enlaces gratuitos, inténtalo más tarde' },
});
