import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck, FiMinus } from "react-icons/fi";
import Reveal from "../ui/Reveal";
import SectionHeading from "./SectionHeading";

const Item = ({ si = true, children })=>(
    <li className={`flex items-start gap-3 ${si ? '' : 'text-zinc-400 dark:text-zinc-500'}`}>
        { si
            ? <FiCheck aria-label="Incluido" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            : <FiMinus aria-label="No incluido" className="mt-0.5 h-4 w-4 shrink-0" /> }
        <span>{ children }</span>
    </li>
);

const Plans = ()=>(
    <section id="planes" className="scroll-mt-20 py-24 sm:py-32">
        <div className="container-app">
            <SectionHeading etiqueta="Precio" titulo="Un precio fácil:" acento="cero">
                Acorta al momento sin registrarte, o crea tu cuenta para guardar y gestionar tus enlaces.
            </SectionHeading>

            <div className="mx-auto mt-16 grid max-w-4xl items-stretch gap-6 md:grid-cols-2">
                <Reveal className="flex flex-col rounded-3xl border border-zinc-900/10 bg-white p-8 dark:border-white/10 dark:bg-zinc-900/60">
                    <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">Sin cuenta</h3>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Para un enlace rápido.</p>
                    <p className="mt-6 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">Gratis <span className="text-base font-normal text-zinc-500">· para siempre</span></p>
                    <ul className="mt-8 flex-1 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
                        <Item>Acorta cualquier enlace http o https</Item>
                        <Item>El enlace dura 24 horas</Item>
                        <Item si={ false }>Alias personalizado</Item>
                        <Item si={ false }>Contador de clics</Item>
                        <Item si={ false }>Editar o eliminar</Item>
                    </ul>
                    <a href="#top" className="btn-secondary mt-8 w-full py-3">Acortar ahora</a>
                </Reveal>

                <Reveal delay={ 100 } className="relative rounded-3xl bg-gradient-to-b from-indigo-500 via-violet-500 to-cyan-400 p-px shadow-2xl shadow-indigo-500/20">
                    <div className="flex h-full flex-col rounded-[calc(1.5rem-1px)] bg-white p-8 dark:bg-zinc-950">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">Con cuenta</h3>
                            <span className="rounded-full bg-gradient-to-r from-primary to-secondary px-2.5 py-1 text-xs font-semibold text-white">Recomendado</span>
                        </div>
                        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Para tener todo bajo control.</p>
                        <p className="mt-6 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">Gratis <span className="text-base font-normal text-zinc-500">· para siempre</span></p>
                        <ul className="mt-8 flex-1 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
                            <Item>Enlaces que no caducan</Item>
                            <Item>Alias personalizado</Item>
                            <Item>Contador de clics por enlace</Item>
                            <Item>Edita el destino o elimina cuando quieras</Item>
                            <Item>Búsqueda y descripción para cada enlace</Item>
                        </ul>
                        <Link to="/registrar" className="btn mt-8 w-full bg-zinc-950 py-3 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
                            Crear cuenta gratis <FiArrowRight />
                        </Link>
                    </div>
                </Reveal>
            </div>
        </div>
    </section>
);

export default Plans;
