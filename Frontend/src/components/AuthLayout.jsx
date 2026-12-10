import { FiCheck } from "react-icons/fi";

const VENTAJAS = [
    'Guarda todos tus enlaces en un solo lugar',
    'Elige un alias fácil de recordar',
    'Mira cuántas veces se abrió cada enlace',
];

// Marco común de login, registro y recuperación de contraseña
const AuthLayout = ({ titulo, subtitulo, children, pie })=>(
    <div className="container-app py-10 sm:py-16">
        <div className="card mx-auto grid max-w-5xl overflow-hidden lg:grid-cols-2">
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary via-indigo-600 to-secondary p-10 text-white lg:flex">
                <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
                <div aria-hidden="true" className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />
                <div className="relative">
                    <p className="text-sm font-semibold uppercase tracking-wider text-white/70">Small-link</p>
                    <h2 className="mt-3 text-3xl font-bold leading-tight">Enlaces cortos que puedes gestionar.</h2>
                </div>
                <ul className="relative space-y-4">
                    { VENTAJAS.map(v => (
                        <li key={ v } className="flex items-center gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
                                <FiCheck className="h-3.5 w-3.5" />
                            </span>
                            <span className="text-white/90">{ v }</span>
                        </li>
                    ))}
                </ul>
                <p className="relative text-sm text-white/60">Gratis y de código abierto.</p>
            </aside>

            <div className="p-6 sm:p-10 lg:p-12">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{ titulo }</h1>
                { subtitulo && <p className="mt-2 text-slate-500 dark:text-zinc-400">{ subtitulo }</p> }
                <div className="mt-8">{ children }</div>
                { pie && <div className="mt-8 border-t border-slate-200 pt-6 text-sm text-slate-500 dark:border-zinc-800 dark:text-zinc-400">{ pie }</div> }
            </div>
        </div>
    </div>
);

export default AuthLayout;
