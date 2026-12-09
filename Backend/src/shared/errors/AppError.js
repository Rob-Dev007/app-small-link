// Error de aplicación con código HTTP. Lanzarlo desde cualquier controlador
// y el errorHandler central responde { msg } con ese status.
export default class AppError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
    }
}
