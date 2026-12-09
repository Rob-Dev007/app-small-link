// API pública del módulo links.
import { suscribir } from '../../shared/events/eventBus.js';
import { EVENTOS } from '../../shared/events/eventos.js';
import { sumarClic } from './links.service.js';

export { default as linksRouter } from './links.routes.js';
export { default as publicLinksRouter } from './public.routes.js';
export { resolverEnlace } from './links.service.js';

let iniciado = false;

// El contador de clics de cada URL se actualiza al recibir el evento de visita
export const iniciarLinks = () => {
    if (iniciado) return;
    iniciado = true;

    suscribir(EVENTOS.LINK_VISITADO, ({ linkId }) => sumarClic(linkId));
};
