import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiAlertTriangle, FiCheck, FiInfo, FiTrash2, FiX } from "react-icons/fi";
import { cerrarToast, suscribirNotificaciones } from "../../helpers/toast";

const TIPOS = {
    success: { Icono: FiCheck, color: 'bg-emerald-500 shadow-emerald-500/40', barra: 'from-emerald-400 to-cyan-400' },
    error: { Icono: FiX, color: 'bg-red-500 shadow-red-500/40', barra: 'from-red-500 to-orange-400' },
    warning: { Icono: FiAlertTriangle, color: 'bg-amber-500 shadow-amber-500/40', barra: 'from-amber-400 to-orange-400' },
    info: { Icono: FiInfo, color: 'bg-primary shadow-primary/40', barra: 'from-primary to-secondary' },
};

const SALIDA_MS = 200;

const Toast = ({ toast: { id, icon, title, text, duracion } })=>{
    const { Icono, color, barra } = TIPOS[icon] || TIPOS.info;
    const [ saliendo, setSaliendo ] = useState(false);
    const [ pausado, setPausado ] = useState(false);
    const restante = useRef(duracion);
    const inicio = useRef(Date.now());

    const cerrar = ()=>{
        setSaliendo(true);
        setTimeout(()=> cerrarToast(id), SALIDA_MS);
    };

    // Temporizador que se pausa con el ratón encima
    useEffect(()=>{
        if(pausado || saliendo) return;
        inicio.current = Date.now();
        const t = setTimeout(cerrar, restante.current);
        return ()=>{
            clearTimeout(t);
            restante.current -= Date.now() - inicio.current;
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[pausado, saliendo]);

    return(
        <li
            role={ icon === 'error' ? 'alert' : 'status' }
            onMouseEnter={ ()=> setPausado(true) }
            onMouseLeave={ ()=> setPausado(false) }
            className={`pointer-events-auto relative w-full overflow-hidden rounded-2xl bg-zinc-950/90 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] ring-1 ring-white/10 backdrop-blur-xl dark:bg-zinc-800/90 dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9)] dark:ring-white/15 transition duration-200 sm:w-[360px] ${saliendo ? 'translate-y-2 scale-95 opacity-0' : 'animate-[toast-in_0.35s_cubic-bezier(0.21,1.02,0.73,1)_both]'}`}
        >
            <div aria-hidden="true" className="pointer-events-none absolute -left-10 -top-10 h-24 w-24 rounded-full bg-indigo-500/25 blur-2xl" />
            <div className="relative flex items-center gap-3 py-3 pl-3.5 pr-2">
                <span aria-hidden="true" className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white shadow-lg ${color}`}>
                    <Icono className="h-3.5 w-3.5" strokeWidth={ 3 } />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug">{ title }</p>
                    { text && <p className="mt-0.5 text-xs leading-snug text-white/60">{ text }</p> }
                </div>
                <button type="button" onClick={ cerrar } className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/40 transition hover:bg-white/10 hover:text-white" aria-label="Cerrar notificación">
                    <FiX className="h-4 w-4" />
                </button>
            </div>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-white/5">
                <span
                    className={`block h-full origin-left bg-gradient-to-r ${barra} motion-reduce:hidden`}
                    style={{ animation: `progreso-inverso ${duracion}ms linear both`, animationPlayState: pausado ? 'paused' : 'running' }}
                />
            </span>
        </li>
    );
};

const Confirmacion = ({ datos: { title, text, confirmText, cancelText, resolver } })=>{
    const cancelar = useRef(null);

    useEffect(()=>{
        const anteriorFoco = document.activeElement;
        cancelar.current?.focus();
        const alPulsar = (e)=>{ if(e.key === 'Escape') resolver(false); };
        document.addEventListener('keydown', alPulsar);
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return ()=>{
            document.removeEventListener('keydown', alPulsar);
            document.body.style.overflow = anterior;
            anteriorFoco?.focus?.();
        };
    },[resolver]);

    return(
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center" role="alertdialog" aria-modal="true" aria-labelledby="confirmacion-titulo" aria-describedby={ text ? 'confirmacion-texto' : undefined }>
            <div className="absolute inset-0 animate-[fade-up_0.25s_ease-out_both] bg-zinc-950/40 backdrop-blur-md dark:bg-black/60" onClick={ ()=> resolver(false) } aria-hidden="true" />
            <div className="relative w-full max-w-sm animate-fade-up overflow-hidden rounded-3xl border border-zinc-900/10 bg-white p-6 text-center shadow-[0_40px_120px_-20px_rgba(24,24,27,0.45)] dark:border-white/10 dark:bg-zinc-900 sm:p-7">
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-500/60 to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute -top-20 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-red-500/10 blur-3xl" />
                <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 ring-1 ring-inset ring-red-500/20 dark:text-red-400">
                    <FiTrash2 className="h-6 w-6" />
                </span>
                <h2 id="confirmacion-titulo" className="relative mt-5 text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">{ title }</h2>
                { text && <p id="confirmacion-texto" className="relative mt-2 text-sm text-zinc-500 dark:text-zinc-400">{ text }</p> }
                <div className="relative mt-7 grid grid-cols-2 gap-3">
                    <button ref={ cancelar } type="button" onClick={ ()=> resolver(false) } className="btn h-11 rounded-xl border border-zinc-900/10 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10">
                        { cancelText }
                    </button>
                    <button type="button" onClick={ ()=> resolver(true) } className="btn h-11 rounded-xl bg-red-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_8px_24px_-8px_rgba(220,38,38,0.6)] hover:bg-red-700">
                        { confirmText }
                    </button>
                </div>
            </div>
        </div>
    );
};

// Pila de avisos (abajo a la derecha; arriba en móvil) y diálogo de confirmación
const Notificaciones = ()=>{
    const [ { toasts, confirmacion }, setEstado ] = useState({ toasts: [], confirmacion: null });

    useEffect(()=> suscribirNotificaciones(setEstado), []);

    return createPortal(
        <>
            <ol aria-label="Notificaciones" className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:bottom-0 sm:right-0 sm:top-auto sm:items-end sm:p-6">
                { toasts.map((t)=> <Toast key={ t.id } toast={ t } />) }
            </ol>
            { confirmacion && <Confirmacion datos={ confirmacion } /> }
        </>,
        document.body
    );
};

export default Notificaciones;
