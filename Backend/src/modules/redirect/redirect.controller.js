import { resolverDestino } from '../links/index.js';

// Redirige un código corto o alias a su URL de destino.
// 404 si no existe y 410 si caducó (los lanza links como AppError).
export const redirigir = async (req, res) => {
    res.redirect(await resolverDestino(req.params.codigo));
};
