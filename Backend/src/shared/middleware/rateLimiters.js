import rateLimit from 'express-rate-limit';
import { MongoRateLimitStore } from './mongoRateLimitStore.js';

const opcionesBase = {
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    // En los tests se desactivan, salvo en el test que comprueba el propio límite
    skip: () => process.env.NODE_ENV === 'test' && process.env.RATE_LIMIT !== 'on',
    // Si MongoDB falla, la petición pasa sin límite: mejor eso que tumbar el login entero
    passOnStoreError: true,
};

// Login: solo cuentan los intentos fallidos, así un usuario que entra bien no se bloquea
export const loginLimiter = rateLimit({
    ...opcionesBase,
    store: new MongoRateLimitStore('login'),
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { msg: 'Demasiados intentos, inténtalo de nuevo en 15 minutos' },
});

// Recuperación y cambio de contraseña: frena la fuerza bruta y el envío masivo de emails
export const authLimiter = rateLimit({
    ...opcionesBase,
    store: new MongoRateLimitStore('auth'),
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { msg: 'Demasiados intentos, inténtalo de nuevo en 15 minutos' },
});

// Registro de usuarios
export const registroLimiter = rateLimit({
    ...opcionesBase,
    store: new MongoRateLimitStore('registro'),
    windowMs: 60 * 60 * 1000,
    limit: 5,
    message: { msg: 'Demasiados registros desde esta conexión, inténtalo más tarde' },
});

// Acortador público sin login: evita que llenen la base de datos
export const publicShortenLimiter = rateLimit({
    ...opcionesBase,
    store: new MongoRateLimitStore('publico'),
    windowMs: 60 * 60 * 1000,
    limit: 20,
    message: { msg: 'Has alcanzado el límite de enlaces gratuitos, inténtalo más tarde' },
});
