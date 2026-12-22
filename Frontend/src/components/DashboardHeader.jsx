import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { FiX } from "react-icons/fi";
import Logo from "./ui/Logo";
import SidebarContent from "./dashboard/SidebarContent";
import UseAuth from "../hooks/UseAuth";
import useUrl from "../hooks/useUrl";

const fondoBarra = "bg-white/70 backdrop-blur-2xl dark:bg-zinc-950/70";

// Barra lateral del panel: fija en escritorio (lg) y cajón con fundido en móvil/tablet
const DashboardHeader = ()=>{
    const { auth, cerrarSesion } = UseAuth();
    const { resumen } = useUrl();
    const { pathname, search } = useLocation();
    const ruta = pathname + search;
    // El cajón recuerda en qué ruta se abrió: al navegar a otra queda cerrado
    const [ abiertoEn, setAbiertoEn ] = useState(null);
    const abierto = abiertoEn === ruta;
    const cerrar = useCallback(()=> setAbiertoEn(null), []);

    useEffect(()=>{
        if(!abierto) return;
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const alPulsar = (e)=> e.key === 'Escape' && cerrar();
        document.addEventListener('keydown', alPulsar);
        const mq = window.matchMedia('(min-width: 1024px)');
        const alCambiar = (e)=> e.matches && cerrar();
        mq.addEventListener('change', alCambiar);
        return ()=>{
            document.body.style.overflow = anterior;
            document.removeEventListener('keydown', alPulsar);
            mq.removeEventListener('change', alCambiar);
        };
    },[abierto, cerrar]);

    const contenido = (enCajon)=> (
        <SidebarContent
            usuario={ auth }
            resumen={ resumen }
            onCerrarSesion={ cerrarSesion }
            onNavegar={ enCajon ? cerrar : undefined }
            temaGrande={ enCajon }
        />
    );

    return(
        <>
            {/* Escritorio */}
            <aside className={`fixed inset-y-0 left-0 z-40 hidden w-72 overflow-y-auto border-r border-zinc-900/10 dark:border-white/10 lg:block ${fondoBarra}`}>
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_80%_70%_at_30%_0%,rgba(79,70,229,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_80%_70%_at_30%_0%,rgba(99,102,241,0.22),transparent_70%)]" />
                <div className="relative h-full">{ contenido(false) }</div>
            </aside>

            {/* Móvil / tablet: barra superior */}
            <header className={`sticky top-0 z-40 flex h-16 items-center justify-between border-b border-zinc-900/10 px-4 dark:border-white/10 sm:px-6 lg:hidden ${fondoBarra}`}>
                <Logo to="/dashboard" />
                <button
                    type="button"
                    onClick={ ()=> setAbiertoEn(ruta) }
                    aria-expanded={ abierto }
                    aria-controls="cajon-panel"
                    aria-label="Abrir menú del panel"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-900/10 bg-white/60 transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                >
                    <span aria-hidden="true" className="relative block h-3 w-4">
                        <span className="absolute left-0 top-0.5 block h-[1.5px] w-4 rounded-full bg-zinc-900 dark:bg-white" />
                        <span className="absolute bottom-0.5 left-0 block h-[1.5px] w-2.5 rounded-full bg-zinc-900 dark:bg-white" />
                    </span>
                </button>
            </header>

            {/* Cajón móvil con fundido */}
            { createPortal(
                <div
                    id="cajon-panel"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menú del panel"
                    aria-hidden={ !abierto }
                    className={`fixed inset-0 z-50 transition-[opacity,visibility] duration-500 lg:hidden ${abierto ? 'visible opacity-100' : 'pointer-events-none invisible opacity-0'}`}
                >
                    <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm" onClick={ cerrar } aria-hidden="true" />
                    <div className={`absolute inset-y-0 left-0 w-[19rem] max-w-[85vw] overflow-y-auto border-r border-zinc-900/10 bg-white/90 shadow-2xl backdrop-blur-2xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] dark:border-white/10 dark:bg-zinc-950/90 ${abierto ? 'translate-x-0' : '-translate-x-full'}`}>
                        <button type="button" onClick={ cerrar } className="btn-icon absolute right-3 top-4 z-10 rounded-full" aria-label="Cerrar menú">
                            <FiX className="h-5 w-5" />
                        </button>
                        { contenido(true) }
                    </div>
                </div>,
                document.body
            )}
        </>
    );
};

export default DashboardHeader;
