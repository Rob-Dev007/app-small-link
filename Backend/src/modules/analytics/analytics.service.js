import * as visitas from './visita.repository.js';

export const registrarVisita = ({ linkId, ownerId, fecha, referer }) =>
    visitas.registrar({ linkId, ownerId, fecha, referer });
