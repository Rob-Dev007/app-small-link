import AppError from '../errors/AppError.js';

export const notFound = (req, res, next) => {
    next(new AppError(404, 'Ruta no encontrada'));
};

// Manejador central: toda respuesta de error tiene la forma { msg }
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
    // Si la respuesta ya empezó a enviarse no se puede cambiar: Express cierra la conexión
    if (res.headersSent) {
        return next(err);
    }

    const codigo = err.statusCode || err.status;
    // Solo códigos de error HTTP válidos; cualquier otra cosa es un fallo interno
    let status = Number.isInteger(codigo) && codigo >= 400 && codigo <= 599 ? codigo : 500;
    let msg = err.message;

    // JSON mal formado en el body
    if (err.type === 'entity.parse.failed') {
        status = 400;
        msg = 'El cuerpo de la petición no es JSON válido';
    }
    // Body demasiado grande
    if (err.type === 'entity.too.large') {
        status = 413;
        msg = 'El cuerpo de la petición es demasiado grande';
    }
    // Índice único de MongoDB (correo o alias repetido)
    if (err.code === 11000) {
        status = 409;
        msg = 'Ya existe un registro con ese valor';
    }
    // ObjectId inválido u otros errores de conversión de Mongoose
    if (err.name === 'CastError') {
        status = 400;
        msg = 'Identificador no válido';
    }
    // El mensaje de Mongoose nombra el modelo y los campos internos ("Url validation failed: ...")
    if (err.name === 'ValidationError') {
        status = 400;
        msg = 'Los datos enviados no son válidos';
    }

    if (status >= 500) {
        console.error(`${req.method} ${req.originalUrl}`, err);
        msg = 'Error interno del servidor'; // no exponer detalles internos
    }

    res.status(status).json({ msg });
};
