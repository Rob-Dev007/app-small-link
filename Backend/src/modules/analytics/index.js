// Módulo analytics: guarda cada visita a un enlace para las estadísticas.
// Por ahora solo escucha eventos; los endpoints de estadísticas llegarán después.
import { suscribir } from '../../shared/events/eventBus.js';
import { EVENTOS } from '../../shared/events/eventos.js';
import { registrarVisita } from './analytics.service.js';

let iniciado = false;

export const iniciarAnalytics = () => {
    if (iniciado) return;
    iniciado = true;

    suscribir(EVENTOS.LINK_VISITADO, registrarVisita);
};
