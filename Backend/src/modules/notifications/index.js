// Módulo notifications: envía los emails como reacción a eventos de otros módulos.
// No expone rutas ni funciones: solo escucha eventos.
import { suscribir } from '../../shared/events/eventBus.js';
import { EVENTOS } from '../../shared/events/eventos.js';
import registroEmail from './registroEmail.js';
import olvidePasswordEmail from './olvidePasswordEmail.js';

let iniciado = false;

export const iniciarNotifications = () => {
    if (iniciado) return;
    iniciado = true;

    suscribir(EVENTOS.USUARIO_REGISTRADO, registroEmail);
    suscribir(EVENTOS.RECUPERACION_SOLICITADA, olvidePasswordEmail);
};
