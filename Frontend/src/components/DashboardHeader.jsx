import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { FiLink, FiLogOut } from "react-icons/fi";
import Logo from "./ui/Logo";
import ThemeToggle from "./ui/ThemeToggle";
import UseAuth from "../hooks/UseAuth";

const iniciales = ({ nombres = '', apellidos = '' })=>
    `${nombres.trim()[0] || ''}${apellidos.trim()[0] || ''}`.toUpperCase() || '?';

const DashboardHeader = ()=>{
    const { auth, cerrarSesion } = UseAuth();

    // Igual que en la home: transparente arriba, difuminado al hacer scroll
    const [ conScroll, setConScroll ] = useState(false);
    useEffect(()=>{
        const alMover = ()=> setConScroll(window.scrollY > 8);
        alMover();
        window.addEventListener('scroll', alMover, { passive: true });
        return ()=> window.removeEventListener('scroll', alMover);
    },[]);

    return(
        <header className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
            conScroll
                ? 'border-zinc-900/10 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/75'
                : 'border-transparent bg-transparent'
        }`}>
            <div className="container-app flex h-16 items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                    <Logo to="/dashboard" />
                    <nav aria-label="Panel" className="hidden sm:block">
                        <NavLink
                            to="/dashboard"
                            end
                            className={({ isActive })=> `inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${isActive
                                ? 'bg-zinc-900/5 text-zinc-950 ring-1 ring-inset ring-zinc-900/10 dark:bg-white/10 dark:text-white dark:ring-white/10'
                                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'}`}
                        >
                            <FiLink className="h-3.5 w-3.5" /> Enlaces
                        </NavLink>
                    </nav>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                    <ThemeToggle />
                    <div className="hidden items-center gap-2.5 border-l border-zinc-900/10 pl-3 dark:border-white/10 md:flex">
                        <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-xs font-semibold text-white ring-2 ring-white dark:ring-zinc-950">
                            { iniciales(auth) }
                        </span>
                        <span className="max-w-[10rem] truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">{ auth?.nombres }</span>
                    </div>
                    <button type="button" onClick={ cerrarSesion } className="btn-ghost h-9 rounded-full px-3" title="Cerrar sesión">
                        <FiLogOut className="h-4 w-4" />
                        <span className="hidden sm:inline">Salir</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default DashboardHeader;
