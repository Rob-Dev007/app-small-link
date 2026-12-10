import { NavLink } from "react-router-dom";
import { FiLink, FiLogOut } from "react-icons/fi";
import Logo from "./ui/Logo";
import ThemeToggle from "./ui/ThemeToggle";
import UseAuth from "../hooks/UseAuth";

const iniciales = ({ nombres = '', apellidos = '' })=>
    `${nombres.trim()[0] || ''}${apellidos.trim()[0] || ''}`.toUpperCase() || '?';

const DashboardHeader = ()=>{
    const { auth, cerrarSesion } = UseAuth();

    return(
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-lg dark:border-zinc-800/80 dark:bg-zinc-950/80">
            <div className="container-app flex h-16 items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                    <Logo to="/dashboard" />
                    <nav aria-label="Panel" className="hidden sm:block">
                        <NavLink
                            to="/dashboard"
                            end
                            className={({ isActive })=> `btn px-3 py-2 ${isActive
                                ? 'bg-slate-100 text-slate-900 dark:bg-zinc-800 dark:text-white'
                                : 'text-slate-600 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800'}`}
                        >
                            <FiLink className="h-4 w-4" /> Enlaces
                        </NavLink>
                    </nav>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                    <ThemeToggle />
                    <div className="hidden items-center gap-2.5 md:flex">
                        <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-xs font-bold text-white">
                            { iniciales(auth) }
                        </span>
                        <span className="max-w-[10rem] truncate text-sm font-medium">{ auth?.nombres }</span>
                    </div>
                    <button type="button" onClick={ cerrarSesion } className="btn-ghost px-3" title="Cerrar sesión">
                        <FiLogOut className="h-4 w-4" />
                        <span className="hidden sm:inline">Salir</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default DashboardHeader;
