// Notificaciones de la app sin dependencias externas.
// toast() y confirmDelete() se pueden llamar desde cualquier sitio;
// <Notificaciones /> (montado una vez en App) las dibuja.

const suscriptores = new Set();
let estado = { toasts: [], confirmacion: null };
let siguienteId = 1;

const emitir = (cambio)=>{
    estado = { ...estado, ...cambio };
    suscriptores.forEach((fn)=> fn(estado));
};

export const suscribirNotificaciones = (fn)=>{
    suscriptores.add(fn);
    fn(estado);
    return ()=> suscriptores.delete(fn);
};

const MAX_VISIBLES = 3;

// icon: 'success' | 'error' | 'warning' | 'info'
export const toast = ({ icon = 'info', title, text, duracion = 4000 })=>{
    const id = siguienteId++;
    emitir({ toasts: [ ...estado.toasts, { id, icon, title, text, duracion } ].slice(-MAX_VISIBLES) });
    return id;
};

export const cerrarToast = (id)=>{
    emitir({ toasts: estado.toasts.filter((t)=> t.id !== id) });
};

// Devuelve { isConfirmed } como antes, para no cambiar quien la llama
export const confirmDelete = ({ title, text, confirmText = 'Sí, eliminar', cancelText = 'Cancelar' })=>
    new Promise((resolve)=>{
        // Si ya había una abierta, se cancela
        estado.confirmacion?.resolver(false);
        emitir({
            confirmacion: {
                title, text, confirmText, cancelText,
                resolver: (isConfirmed)=>{
                    emitir({ confirmacion: null });
                    resolve({ isConfirmed });
                },
            },
        });
    });
