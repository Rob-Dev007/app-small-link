import AppError from '../errors/AppError.js';

// Valida body, params y/o query con esquemas de zod.
// Sustituye los datos por la versión validada: los campos no declarados se eliminan,
// así el cliente no puede colar campos como `confirmado` o `userId`.
const validate = (schemas) => (req, res, next) => {
    for (const parte of ['params', 'query', 'body']) {
        const schema = schemas[parte];
        if (!schema) continue;

        const resultado = schema.safeParse(req[parte] ?? {});
        if (!resultado.success) {
            const primerError = resultado.error.issues[0];
            return next(new AppError(400, primerError.message));
        }

        // defineProperty funciona también cuando req.query es solo lectura (Express 5)
        Object.defineProperty(req, parte, {
            value: resultado.data,
            writable: true,
            enumerable: true,
            configurable: true,
        });
    }
    next();
};

export default validate;
