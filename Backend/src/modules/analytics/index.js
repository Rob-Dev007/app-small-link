// Módulo analytics: guarda cada visita a un enlace y sirve sus estadísticas.
import { suscribir } from '../../shared/events/eventBus.js';
import { EVENTOS } from '../../shared/events/eventos.js';
import { registrarVisita, eliminarVisitasDeEnlace } from './analytics.service.js';

export { default as analyticsRouter } from './analytics.routes.js';

let iniciado = false;

export const iniciarAnalytics = () => {
    if (iniciado) return;
    iniciado = true;

    suscribir(EVENTOS.LINK_VISITADO, registrarVisita);
    suscribir(EVENTOS.LINK_ELIMINADO, eliminarVisitasDeEnlace);
};
