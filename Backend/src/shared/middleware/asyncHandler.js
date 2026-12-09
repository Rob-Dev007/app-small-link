// Express 4 no captura errores de funciones async: sin esto, una promesa
// rechazada deja la petición colgada. Envuelve el controlador y pasa el error a next().
const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
