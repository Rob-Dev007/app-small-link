import AppError from '../errors/AppError.js';

export const notFound = (req, res, next) => {
    next(new AppError(404, 'Ruta no encontrada'));
};

// Manejador central: toda respuesta de error tiene la forma { msg }
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
    let status = err.statusCode || err.status || 500;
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
    if (err.name === 'ValidationError') {
        status = 400;
    }

    if (status >= 500) {
        console.error(err);
        msg = 'Error interno del servidor'; // no exponer detalles internos
    }

    res.status(status).json({ msg });
};
