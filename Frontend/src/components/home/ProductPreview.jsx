import { FiCheck } from "react-icons/fi";
import Reveal from "../ui/Reveal";
import DashboardHeading from "../dashboard/DashboardHeading";
import StatCards from "../dashboard/StatCards";
import SearchBar from "../dashboard/SearchBar";
import LinkCard from "../LinkCard";
import SidebarContent from "../dashboard/SidebarContent";

// Vista previa del panel con los MISMOS componentes que el dashboard real,
// para que la captura de la home siempre coincida con lo que verá el usuario.
// Datos de ejemplo, no reales.
const EJEMPLOS = [
    { _id: 'e1', customUrl: 'mi-portafolio', urlDestino: 'https://github.com/usuario/portafolio', descripcion: 'Enlace para el CV y LinkedIn', clicks: 128, createdAt: '2026-11-02T10:00:00Z' },
    { _id: 'e2', customUrl: 'cv-2027', urlDestino: 'https://drive.google.com/file/d/1x9-cv-2027', clicks: 47, createdAt: '2026-11-20T10:00:00Z' },
    { _id: 'e3', customUrl: 'charla-ux', urlDestino: 'https://docs.google.com/presentation/d/charla-ux', clicks: 12, createdAt: '2026-12-05T10:00:00Z' },
];
const RESUMEN = { enlaces: 3, clics: 187, maxClics: 128 };
const USUARIO = { nombres: "Ana", apellidos: "García", correo: "ana@ejemplo.com" };

const ProductPreview = ()=>(
    <Reveal className="container-app relative pb-24 sm:pb-32">
        <div aria-hidden="true" className="absolute inset-x-10 top-16 h-72 rounded-full bg-gradient-to-r from-indigo-500/30 via-fuchsia-500/20 to-cyan-400/30 blur-[90px]" />

        <div className="relative mx-auto max-w-6xl [perspective:2200px]">
            <div className="rounded-[1.4rem] border border-zinc-900/10 bg-white/50 p-2 shadow-[0_40px_120px_-30px_rgba(24,24,27,0.35)] ring-1 ring-white/40 backdrop-blur-xl motion-safe:[transform:rotateX(7deg)] motion-safe:transition-transform motion-safe:duration-1000 hover:[transform:rotateX(0deg)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] dark:ring-white/5" style={{ transformOrigin: "50% 0%" }}>
                <div className="pointer-events-none select-none overflow-hidden rounded-2xl border border-zinc-200 bg-slate-50 text-left dark:border-zinc-800 dark:bg-zinc-950" aria-hidden="true" inert="">
                    {/* Barra de ventana */}
                    <div className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex gap-1.5">
                            <span className="h-3 w-3 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                            <span className="h-3 w-3 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                            <span className="h-3 w-3 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                        </div>
                        <div className="mx-auto w-full max-w-xs truncate rounded-lg bg-zinc-100 px-3 py-1 text-center text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                            small-link-app.vercel.app/dashboard
                        </div>
                        <div className="w-12" />
                    </div>

                    <div className="flex">
                    {/* Barra lateral real (solo en escritorio, como en el panel) */}
                    <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white/70 dark:border-zinc-800 dark:bg-zinc-950/70 lg:block">
                        <SidebarContent usuario={ USUARIO } resumen={ RESUMEN } demo />
                    </aside>
                    {/* Panel real en miniatura */}
                    <div className="relative isolate min-w-0 flex-1 overflow-hidden p-5 sm:p-8">
                        <div className="absolute inset-x-0 top-0 -z-10 h-60 bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(79,70,229,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(99,102,241,0.25),transparent_70%)]" />
                        <DashboardHeading nombre="Ana" demo />
                        <div className="mt-6"><StatCards resumen={ RESUMEN } /></div>
                        <div className="mt-6"><SearchBar demo /></div>
                        <div className="mt-4 space-y-3">
                            { EJEMPLOS.map((url, i)=>(
                                <div key={ url._id } className={ i === 2 ? "hidden sm:block" : undefined }>
                                    <LinkCard url={ url } maxClics={ RESUMEN.maxClics } demo />
                                </div>
                            ))}
                        </div>

                        {/* Notificación flotante */}
                        <div className="absolute bottom-6 right-6 hidden items-center gap-2.5 rounded-xl border border-zinc-200 bg-white/95 px-3.5 py-2.5 text-sm font-medium text-zinc-800 shadow-xl backdrop-blur motion-safe:animate-float dark:border-zinc-700 dark:bg-zinc-800/95 dark:text-zinc-100 md:flex">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white"><FiCheck className="h-3.5 w-3.5" /></span>
                            Enlace copiado
                        </div>
                    </div>
                    </div>
                </div>
            </div>
            <p className="mt-4 text-center text-xs text-zinc-400 dark:text-zinc-500">Vista previa del panel con datos de ejemplo</p>
        </div>
    </Reveal>
);

export default ProductPreview;
