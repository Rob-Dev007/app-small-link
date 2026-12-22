import { Link, NavLink } from "react-router-dom";
import { FiArrowUpRight, FiBarChart2, FiGithub, FiGrid, FiHome, FiLink, FiLogOut, FiPlus } from "react-icons/fi";
import Logo from "../ui/Logo";
import ThemeToggle from "../ui/ThemeToggle";
import { REPO_URL } from "../../config/enlaces";

const formato = new Intl.NumberFormat('es-ES');

const Seccion = ({ titulo, children })=>(
    <div>
        <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500">{ titulo }</p>
        <ul className="mt-2 space-y-0.5">{ children }</ul>
    </div>
);

const itemBase = "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition";

const Pronto = ({ Icono, texto })=>(
    <li>
        <span className={`${itemBase} cursor-default text-zinc-400 dark:text-zinc-500`} aria-disabled="true">
            <Icono className="h-[1.05rem] w-[1.05rem]" />
            <span className="flex-1">{ texto }</span>
            <span className="rounded-full border border-zinc-900/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider dark:border-white/10">Pronto</span>
        </span>
    </li>
);

const iniciales = ({ nombres = '', apellidos = '' } = {})=>
    `${nombres.trim()[0] || ''}${apellidos.trim()[0] || ''}`.toUpperCase() || '?';

// Contenido de la barra lateral del panel. Se usa en el escritorio, en el cajón
// móvil y en la vista previa de la home (demo: sin interacción).
const SidebarContent = ({ usuario, resumen, onCerrarSesion, onNavegar, demo = false, temaGrande = false })=>{
    const tab = demo ? -1 : undefined;

    return(
        <div className="flex h-full flex-col gap-7 px-4 py-5">
            <div className="flex items-center justify-between px-1">
                <Logo to="/dashboard" />
            </div>

            <Link
                to="/dashboard?nuevo=1"
                onClick={ onNavegar }
                tabIndex={ tab }
                className="group relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_8px_24px_-8px_rgba(79,70,229,0.55)] transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
                <span aria-hidden="true" className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full dark:via-zinc-950/10" />
                <FiPlus className="h-4 w-4" /> Nuevo enlace
                <kbd className="ml-auto rounded-md border border-white/20 px-1.5 font-sans text-[11px] font-medium text-white/60 dark:border-zinc-950/15 dark:text-zinc-500">N</kbd>
            </Link>

            <nav aria-label="Panel" className="space-y-6">
                <Seccion titulo="Menú">
                    <li>
                        <NavLink
                            to="/dashboard"
                            end
                            onClick={ onNavegar }
                            tabIndex={ tab }
                            className={({ isActive })=> `${itemBase} ${isActive || demo
                                ? 'bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-900/10 dark:bg-white/10 dark:text-white dark:ring-white/10'
                                : 'text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white'}`}
                        >
                            {({ isActive: activo })=> {
                                const isActive = activo || demo;
                                return (
                                <>
                                    { isActive && <span aria-hidden="true" className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-primary to-secondary" /> }
                                    <FiLink className={`h-[1.05rem] w-[1.05rem] ${isActive ? 'text-primary dark:text-indigo-300' : ''}`} />
                                    <span className="flex-1">Enlaces</span>
                                    { resumen && (
                                        <span className="rounded-full bg-zinc-900/5 px-2 py-0.5 text-xs tabular-nums text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                                            { formato.format(resumen.enlaces) }
                                        </span>
                                    )}
                                </>
                            );}}
                        </NavLink>
                    </li>
                    <li>
                        <NavLink
                            to="/dashboard/estadisticas"
                            onClick={ onNavegar }
                            tabIndex={ tab }
                            className={({ isActive })=> `${itemBase} ${isActive && !demo
                                ? 'bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-900/10 dark:bg-white/10 dark:text-white dark:ring-white/10'
                                : 'text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white'}`}
                        >
                            {({ isActive: activo })=> {
                                const isActive = activo && !demo;
                                return (
                                <>
                                    { isActive && <span aria-hidden="true" className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-primary to-secondary" /> }
                                    <FiBarChart2 className={`h-[1.05rem] w-[1.05rem] ${isActive ? 'text-primary dark:text-indigo-300' : ''}`} />
                                    <span className="flex-1">Estadísticas</span>
                                </>
                            );}}
                        </NavLink>
                    </li>
                    <Pronto Icono={ FiGrid } texto="Códigos QR" />
                </Seccion>

                <Seccion titulo="Recursos">
                    <li>
                        <Link to="/" tabIndex={ tab } className={`${itemBase} text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white`}>
                            <FiHome className="h-[1.05rem] w-[1.05rem]" /> Página de inicio
                        </Link>
                    </li>
                    <li>
                        <a href={ REPO_URL } target="_blank" rel="noreferrer" tabIndex={ tab } className={`${itemBase} text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white`}>
                            <FiGithub className="h-[1.05rem] w-[1.05rem]" />
                            <span className="flex-1">Código en GitHub</span>
                            <FiArrowUpRight className="h-3.5 w-3.5 opacity-50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </a>
                    </li>
                </Seccion>
            </nav>

            {/* Tarjeta destacada: actividad y atajos */}
            <div className="relative isolate overflow-hidden rounded-2xl bg-zinc-950 p-4 text-white ring-1 ring-white/10">
                <div aria-hidden="true" className="absolute -right-10 -top-12 -z-10 h-32 w-32 rounded-full bg-indigo-500/50 blur-2xl" />
                <div aria-hidden="true" className="absolute -bottom-12 -left-8 -z-10 h-28 w-28 rounded-full bg-cyan-400/30 blur-2xl" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-grain opacity-[0.08]" />
                <p className="text-xs font-medium text-white/60">Tu actividad</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">
                    { resumen ? formato.format(resumen.clics) : '—' }
                    <span className="ml-1.5 font-display text-lg font-normal italic text-white/70">clics</span>
                </p>
                <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-xs text-white/70">
                    <p className="flex items-center justify-between">Nuevo enlace <kbd className="rounded-md bg-white/10 px-1.5 py-0.5 font-sans text-[11px] text-white">N</kbd></p>
                    <p className="flex items-center justify-between">Buscar <kbd className="rounded-md bg-white/10 px-1.5 py-0.5 font-sans text-[11px] text-white">/</kbd></p>
                </div>
            </div>

            <div className="mt-auto space-y-4">
                <ThemeToggle grande={ temaGrande } />
                <div className="flex items-center gap-3 rounded-2xl border border-zinc-900/10 bg-white/70 p-2.5 dark:border-white/10 dark:bg-white/5">
                    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-xs font-semibold text-white">
                        { iniciales(usuario) }
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">{ [usuario?.nombres, usuario?.apellidos].filter(Boolean).join(' ') }</p>
                        { usuario?.correo && <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{ usuario.correo }</p> }
                    </div>
                    <button type="button" onClick={ onCerrarSesion } tabIndex={ tab } className="btn-icon h-8 w-8 shrink-0 hover:!bg-red-500/10 hover:!text-red-600 dark:hover:!text-red-400" aria-label="Cerrar sesión" title="Cerrar sesión">
                        <FiLogOut className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SidebarContent;
