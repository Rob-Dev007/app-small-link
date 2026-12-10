import { resolverEnlace } from '../links/index.js';
import { publicar } from '../../shared/events/eventBus.js';
import { EVENTOS } from '../../shared/events/eventos.js';

// Solo guardamos el dominio de origen, nunca la URL completa (puede llevar datos personales)
const dominioDe = (referer) => {
    try {
        return referer ? new URL(referer).hostname : null;
    } catch {
        return null;
    }
};

// Redirige un código corto o alias a su URL de destino.
// 404 si no existe y 410 si caducó (los lanza links como AppError).
// El clic se registra en segundo plano mediante el evento LINK_VISITADO.
export const redirigir = async (req, res) => {
    const { linkId, ownerId, urlDestino } = await resolverEnlace(req.params.codigo);

    publicar(EVENTOS.LINK_VISITADO, {
        linkId,
        ownerId,
        fecha: new Date(),
        referer: dominioDe(req.get('referer')),
    });

    res.redirect(urlDestino);
};
