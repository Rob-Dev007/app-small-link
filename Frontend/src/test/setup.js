import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { act, cleanup } from '@testing-library/react';
import { cerrarToast, suscribirNotificaciones } from '../helpers/toast';

// El store de notificaciones es global: se vacía para que nada pase de un test a otro
const vaciarNotificaciones = ()=>{
    let estado;
    suscribirNotificaciones((e)=>{ estado = e; })();
    act(()=>{
        estado.toasts.forEach((t)=> cerrarToast(t.id));
        estado.confirmacion?.resolver(false);
    });
};

afterEach(()=>{
    vaciarNotificaciones();
    cleanup();
    localStorage.clear();
    vi.useRealTimers();
});
