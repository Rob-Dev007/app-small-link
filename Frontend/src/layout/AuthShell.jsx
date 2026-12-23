import { Link, Outlet } from "react-router-dom";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import Logo from "../components/ui/Logo";
import ThemeToggle from "../components/ui/ThemeToggle";
import LinkCard from "../components/LinkCard";
import { Suspense } from "react";
import Cargando from "../components/ui/Cargando";

const VENTAJAS = [
    'Alias personalizados que se convierten solos',
    'Clics de cada enlace en tu panel',
    'Gratis, sin anuncios y de código abierto',
];

const EJEMPLO = {
    _id: 'auth-demo', customUrl: 'mi-portafolio', urlDestino: 'https://github.com/usuario/portafolio',
    descripcion: 'Enlace para el CV y LinkedIn', clicks: 128, createdAt: '2026-11-02T10:00:00Z',
};

// Panel visual: siempre oscuro (clase "dark" local) con piezas reales del panel
const PanelVisual = ()=>(
    <div className="dark hidden p-3 lg:block">
        <div className="sticky top-3 flex h-[calc(100vh-1.5rem)] flex-col justify-between overflow-hidden rounded-[2rem] bg-zinc-950 p-12 text-white ring-1 ring-white/10 xl:p-14">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute -left-20 -top-24 h-[28rem] w-[28rem] rounded-full bg-indigo-600/40 blur-[110px] motion-safe:animate-aurora" />
                <div className="absolute -bottom-24 -right-16 h-[26rem] w-[26rem] rounded-full bg-cyan-500/25 blur-[110px] motion-safe:animate-aurora-slow" />
                <div className="absolute left-1/3 top-1/2 h-72 w-72 rounded-full bg-fuchsia-600/15 blur-[100px]" />
                <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black_20%,transparent_75%)]" />
                <div className="absolute inset-0 bg-grain opacity-[0.07]" />
            </div>

            <div className="relative">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/70 backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Tu panel de enlaces
                </p>
                <h2 className="mt-6 max-w-md text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.04em] xl:text-5xl">
                    Comparte enlaces que la gente{" "}
                    <span className="text-gradient pr-1 font-display font-normal italic tracking-normal">recuerda</span>
                </h2>
            </div>

            {/* Composición con componentes reales del panel */}
            <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
                <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-r from-indigo-500/20 to-cyan-400/20 blur-2xl" />
                <div className="relative -rotate-2 transition duration-700 hover:rotate-0">
                    <LinkCard url={ EJEMPLO } maxClics={ 128 } demo />
                </div>
                <div className="relative ml-auto mt-4 w-56 rotate-2 rounded-2xl border border-white/10 bg-zinc-900/80 p-4 backdrop-blur-xl">
                    <p className="text-xs text-white/60">Tu actividad</p>
                    <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">
                        342 <span className="font-display text-lg font-normal italic text-white/70">clics</span>
                    </p>
                </div>
                <div className="absolute -left-4 bottom-2 flex items-center gap-2.5 rounded-xl border border-white/10 bg-zinc-800/95 px-3.5 py-2.5 text-sm font-medium shadow-xl motion-safe:animate-float">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500"><FiCheck className="h-3.5 w-3.5" /></span>
                    Enlace copiado
                </div>
            </div>

            <ul className="relative space-y-3">
                { VENTAJAS.map(v => (
                    <li key={ v } className="flex items-center gap-3 text-sm text-white/75">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15">
                            <FiCheck className="h-3 w-3" />
                        </span>
                        { v }
                    </li>
                ))}
            </ul>
        </div>
    </div>
);

// Marco a pantalla completa de login, registro y recuperación de contraseña
const AuthShell = ()=>(
    <div className="relative isolate grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
        <div className="relative flex min-h-screen flex-col px-5 py-5 sm:px-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-400/20 blur-[110px] dark:bg-indigo-600/20" />
                <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_60%_50%_at_0%_0%,black,transparent)]" />
            </div>

            <div className="flex items-center justify-between">
                <Logo />
                <ThemeToggle />
            </div>

            <main className="flex flex-1 items-center justify-center py-12">
                <div className="w-full max-w-[400px] animate-fade-up">
                    <Suspense fallback={ <Cargando /> }>
                        <Outlet />
                    </Suspense>
                </div>
            </main>

            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <Link to="/" className="inline-flex items-center gap-1.5 transition hover:text-zinc-950 dark:hover:text-white">
                    <FiArrowLeft className="h-3.5 w-3.5" /> Volver al inicio
                </Link>
                <span>© { new Date().getFullYear() } Small-link</span>
            </div>
        </div>

        <PanelVisual />
    </div>
);

export default AuthShell;
