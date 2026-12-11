import { useState } from "react";
import { FiArrowRight, FiBarChart2, FiEdit3, FiEyeOff, FiGithub, FiTag } from "react-icons/fi";
import Reveal from "../ui/Reveal";
import SectionHeading from "./SectionHeading";
import { aliasFinal } from "../../helpers/aliasUrl";
import { DOMINIO_CORTO } from "../../config/enlaces";
import { REPO_URL } from "../../config/enlaces";

const Celda = ({ className = "", delay = 0, children })=>(
    <Reveal
        delay={ delay }
        className={`group relative overflow-hidden rounded-3xl border border-zinc-900/10 bg-white p-7 shadow-sm transition duration-500 hover:shadow-xl hover:shadow-zinc-900/5 dark:border-white/10 dark:bg-zinc-900/60 dark:hover:border-white/20 sm:p-8 ${className}`}
    >
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-gradient-to-br from-indigo-500/10 to-cyan-400/10 opacity-0 blur-2xl transition duration-700 group-hover:opacity-100" />
        <div className="relative">{ children }</div>
    </Reveal>
);

const Icono = ({ icono: I })=>(
    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-900/10 bg-zinc-50 text-zinc-700 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-zinc-200">
        <I className="h-[1.1rem] w-[1.1rem]" />
    </span>
);

const Titulo = ({ children })=> <h3 className="mt-5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">{ children }</h3>;
const Texto = ({ children })=> <p className="mt-2 text-zinc-600 dark:text-zinc-400">{ children }</p>;

// Demo interactiva: usa el mismo conversor de alias que el panel
const DemoAlias = ()=>{
    const [ texto, setTexto ] = useState('Mi Portafolio 2027 (versión final)');
    const alias = aliasFinal(texto);

    return(
        <div className="mt-7 rounded-2xl border border-zinc-900/10 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-zinc-950/60 sm:p-5">
            <label htmlFor="demo-alias" className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Escribe lo que quieras</label>
            <input
                id="demo-alias"
                value={ texto }
                onChange={ e => setTexto(e.target.value) }
                maxLength={ 80 }
                className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:focus:border-primary-light"
            />
            <div className="mt-4 flex items-center gap-3 text-sm">
                <FiArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
                <p className="min-w-0 truncate" aria-live="polite">
                    <span className="text-zinc-400 dark:text-zinc-500">{ DOMINIO_CORTO }/</span>
                    <span className="font-semibold text-zinc-950 dark:text-white">{ alias || 'codigo-aleatorio' }</span>
                </p>
            </div>
        </div>
    );
};

const VisualClics = ()=>(
    <ul className="mt-7 space-y-2">
        { [['mi-portafolio', 128, 'w-full'], ['cv-2027', 47, 'w-[38%]'], ['charla-ux', 12, 'w-[12%]']].map(([a, n, w])=>(
            <li key={ a } className="rounded-xl border border-zinc-900/10 bg-zinc-50/80 px-3.5 py-2.5 dark:border-white/10 dark:bg-zinc-950/60">
                <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">/{ a }</span>
                    <span className="tabular-nums text-zinc-500 dark:text-zinc-400">{ n }</span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div className={`h-full rounded-full bg-gradient-to-r from-primary to-secondary ${w}`} />
                </div>
            </li>
        ))}
    </ul>
);

const VisualEditar = ()=>(
    <div className="mt-7 space-y-2 text-sm">
        <div className="rounded-xl border border-zinc-900/10 bg-zinc-50/80 px-3.5 py-2.5 dark:border-white/10 dark:bg-zinc-950/60">
            <span className="font-semibold text-primary dark:text-primary-light">/mi-cv</span>
        </div>
        <div className="truncate rounded-xl border border-dashed border-zinc-300 px-3.5 py-2 text-zinc-400 line-through dark:border-zinc-700 dark:text-zinc-500">→ cv-2026.pdf</div>
        <div className="truncate rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2 text-emerald-700 dark:text-emerald-400">→ cv-2027.pdf</div>
    </div>
);

const VisualPrivacidad = ()=>(
    <dl className="mt-7 grid grid-cols-2 gap-2 text-sm">
        { [['Fecha', true], ['Sitio de origen', true], ['Dirección IP', false], ['Navegador', false]].map(([dato, si])=>(
            <div key={ dato } className={`rounded-xl border px-3 py-2.5 ${si
                ? 'border-zinc-900/10 bg-zinc-50/80 dark:border-white/10 dark:bg-zinc-950/60'
                : 'border-dashed border-zinc-300 dark:border-zinc-700'}`}>
                <dt className={ si ? 'font-medium text-zinc-800 dark:text-zinc-200' : 'text-zinc-400 line-through dark:text-zinc-500' }>{ dato }</dt>
                <dd className="text-xs text-zinc-500 dark:text-zinc-400">{ si ? 'Se guarda' : 'Nunca' }</dd>
            </div>
        ))}
    </dl>
);

const Bento = ()=>(
    <section id="funciones" className="scroll-mt-20 py-24 sm:py-32">
        <div className="container-app">
            <SectionHeading etiqueta="Funciones" titulo="Todo lo que necesitas," acento="nada que sobre">
                Pensado para compartir enlaces en tu CV, redes o presentaciones sin perder el control.
            </SectionHeading>

            <div className="mt-16 grid gap-4 lg:grid-cols-6">
                <Celda className="lg:col-span-4">
                    <Icono icono={ FiTag } />
                    <Titulo>Alias que se leen solos</Titulo>
                    <Texto>Escribe con espacios, tildes o símbolos: lo convertimos al instante en un alias válido. Pruébalo.</Texto>
                    <DemoAlias />
                </Celda>

                <Celda className="lg:col-span-2" delay={ 80 }>
                    <Icono icono={ FiBarChart2 } />
                    <Titulo>Cada clic cuenta</Titulo>
                    <Texto>Mira qué enlaces funcionan mejor.</Texto>
                    <VisualClics />
                </Celda>

                <Celda className="lg:col-span-2">
                    <Icono icono={ FiEdit3 } />
                    <Titulo>Cambia el destino</Titulo>
                    <Texto>El enlace corto sigue igual aunque cambie la página a la que lleva.</Texto>
                    <VisualEditar />
                </Celda>

                <Celda className="lg:col-span-2" delay={ 80 }>
                    <Icono icono={ FiEyeOff } />
                    <Titulo>Privado por diseño</Titulo>
                    <Texto>Contamos visitas, no personas.</Texto>
                    <VisualPrivacidad />
                </Celda>

                <Celda className="flex flex-col lg:col-span-2" delay={ 160 }>
                    <Icono icono={ FiGithub } />
                    <Titulo>Código abierto</Titulo>
                    <Texto>Revisa cómo funciona, propón mejoras o despliega tu propia versión.</Texto>
                    <div className="mt-7 overflow-hidden rounded-xl bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-300 ring-1 ring-white/10">
                        <p><span className="text-zinc-500">$</span> git clone <span className="text-cyan-300">app-small-link</span></p>
                        <p><span className="text-zinc-500">$</span> npm install</p>
                        <p><span className="text-zinc-500">$</span> npm run dev <span className="text-emerald-400">✓</span></p>
                    </div>
                    <a href={ REPO_URL } target="_blank" rel="noreferrer" className="link mt-5 inline-flex items-center gap-1.5 text-sm">
                        Ver repositorio <FiArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </a>
                </Celda>
            </div>
        </div>
    </section>
);

export default Bento;
