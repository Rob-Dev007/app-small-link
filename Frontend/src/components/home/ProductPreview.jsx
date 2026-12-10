import { FiBarChart2, FiCheck, FiCopy, FiEdit2, FiPlus, FiSearch } from "react-icons/fi";
import Reveal from "../ui/Reveal";

// Vista previa ilustrativa del panel (datos de ejemplo, no reales)
const EJEMPLOS = [
    { alias: "mi-portafolio", destino: "github.com/usuario/portafolio", clics: 128, letra: "G" },
    { alias: "cv-2027", destino: "drive.google.com/file/d/1x9…", clics: 47, letra: "D" },
    { alias: "charla-ux", destino: "docs.google.com/presentation/d/…", clics: 12, letra: "D" },
];

const ProductPreview = ()=>(
    <Reveal className="container-app relative pb-24 sm:pb-32">
        <div aria-hidden="true" className="absolute inset-x-10 top-16 h-72 rounded-full bg-gradient-to-r from-indigo-500/30 via-fuchsia-500/20 to-cyan-400/30 blur-[90px]" />

        <div className="relative mx-auto max-w-5xl [perspective:2200px]">
            <div className="rounded-[1.4rem] border border-zinc-900/10 bg-white/50 p-2 shadow-[0_40px_120px_-30px_rgba(24,24,27,0.35)] ring-1 ring-white/40 backdrop-blur-xl motion-safe:[transform:rotateX(7deg)] motion-safe:transition-transform motion-safe:duration-1000 hover:[transform:rotateX(0deg)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] dark:ring-white/5" style={{ transformOrigin: "50% 0%" }}>
                <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 text-left dark:border-zinc-800 dark:bg-zinc-950">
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

                    {/* Contenido */}
                    <div className="relative p-5 sm:p-8">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">Hola, Ana 👋</p>
                                <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">Tus enlaces</p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-primary/30">
                                <FiPlus className="h-3.5 w-3.5" /> Nuevo enlace
                            </span>
                        </div>

                        <div className="mt-5 flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900">
                            <FiSearch className="h-3.5 w-3.5" /> Buscar por alias…
                        </div>

                        <ul className="mt-4 space-y-2.5">
                            { EJEMPLOS.map((e, i)=>(
                                <li key={ e.alias } className={`flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900 ${i === 2 ? "hidden sm:flex" : ""}`}>
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary dark:bg-primary-light/10 dark:text-primary-light">{ e.letra }</span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-primary dark:text-primary-light">/{ e.alias }</p>
                                        <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">→ { e.destino }</p>
                                    </div>
                                    <span className="hidden items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:inline-flex">
                                        <FiBarChart2 className="h-3 w-3" /> { e.clics } clics
                                    </span>
                                    <span className="hidden gap-1 text-zinc-400 md:flex">
                                        <FiCopy className="h-4 w-4" /><FiEdit2 className="ml-2 h-4 w-4" />
                                    </span>
                                </li>
                            ))}
                        </ul>

                        {/* Notificación flotante */}
                        <div className="absolute bottom-6 right-6 hidden items-center gap-2.5 rounded-xl border border-zinc-200 bg-white/95 px-3.5 py-2.5 text-sm font-medium text-zinc-800 shadow-xl backdrop-blur motion-safe:animate-float dark:border-zinc-700 dark:bg-zinc-800/95 dark:text-zinc-100 md:flex">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white"><FiCheck className="h-3.5 w-3.5" /></span>
                            Enlace copiado
                        </div>
                    </div>
                </div>
            </div>
            <p className="mt-4 text-center text-xs text-zinc-400 dark:text-zinc-500">Vista previa del panel con datos de ejemplo</p>
        </div>
    </Reveal>
);

export default ProductPreview;
