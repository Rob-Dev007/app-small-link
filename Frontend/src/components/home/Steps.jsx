import { useEffect, useState } from "react";
import { FiArrowRight, FiBarChart2, FiCheck, FiClipboard, FiCopy, FiTag } from "react-icons/fi";
import Reveal from "../ui/Reveal";
import { aliasFinal } from "../../helpers/aliasUrl";
import { DOMINIO_CORTO } from "../../config/enlaces";

const DURACION = 4000; // ms que dura cada paso en el recorrido automático
const URL_LARGA = "https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL9tY0BWXOZFu";
const TEXTO_ALIAS = "Mi Portafolio 2027";

const reducirMovimiento = ()=> window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Mini demo 1: el enlace largo se escribe solo
const VisualPega = ({ activo })=>(
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/70 p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Tu enlace largo
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 px-1.5 py-0.5 normal-case tracking-normal text-zinc-400">
                <FiClipboard className="h-3 w-3" /> Pegar ⌘V
            </span>
        </div>
        <div className="mt-3 flex h-10 min-w-0 items-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] px-3 font-mono text-xs text-zinc-300">
            <span key={ String(activo) } className={`overflow-hidden whitespace-nowrap ${activo ? 'motion-safe:animate-typing' : ''}`}>
                { URL_LARGA.slice(0, 38) }…
            </span>
            <span className={`ml-0.5 h-4 w-px bg-indigo-400 ${activo ? 'animate-caret' : 'opacity-0'}`} />
        </div>
        <p className="mt-3 text-xs text-zinc-500">{ URL_LARGA.length } caracteres</p>
    </div>
);

// Mini demo 2: el alias se convierte con el mismo conversor del panel
const VisualPersonaliza = ({ activo })=>(
    <div className="space-y-2.5 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/70 p-4">
        <div className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-zinc-300">
            <FiTag className="h-3.5 w-3.5 text-zinc-500" /> { TEXTO_ALIAS }
        </div>
        <div className="flex justify-center">
            <FiArrowRight className={`h-4 w-4 rotate-90 text-indigo-400 transition duration-500 ${activo ? 'translate-y-0.5 opacity-100' : 'opacity-40'}`} />
        </div>
        <div className={`flex h-10 items-center justify-between rounded-xl px-3 text-sm transition duration-700 ${activo
            ? 'bg-gradient-to-r from-indigo-500/20 to-cyan-400/20 text-white ring-1 ring-indigo-400/40'
            : 'bg-white/[0.03] text-zinc-400 ring-1 ring-white/10'}`}>
            <span className="truncate"><span className="text-zinc-500">/</span>{ aliasFinal(TEXTO_ALIAS) }</span>
            <FiCheck className={`h-4 w-4 shrink-0 text-emerald-400 transition duration-500 ${activo ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} />
        </div>
    </div>
);

// Mini demo 3: enlace corto listo y clics que suben
const VisualComparte = ({ activo })=>{
    const [ contador, setClics ] = useState(120);
    const sinAnimacion = reducirMovimiento();
    const clics = !activo ? 120 : sinAnimacion ? 128 : contador;

    useEffect(()=>{
        if(!activo || sinAnimacion) return;
        const id = setInterval(()=> setClics(c => (c < 128 ? c + 1 : c)), 260);
        return ()=>{
            clearInterval(id);
            setClics(120);
        };
    },[activo, sinAnimacion]);

    return(
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/70 p-4">
            <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-1.5 pl-3 ring-1 ring-white/10">
                <span className="min-w-0 flex-1 truncate text-sm">
                    <span className="text-zinc-500">{ DOMINIO_CORTO }/</span>
                    <span className="font-semibold text-white">{ aliasFinal(TEXTO_ALIAS) }</span>
                </span>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition duration-500 ${activo ? 'bg-emerald-500 text-white' : 'bg-white text-zinc-950'}`}>
                    { activo ? <><FiCheck className="h-3 w-3" /> Copiado</> : <><FiCopy className="h-3 w-3" /> Copiar</> }
                </span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-4">
                <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500"><FiBarChart2 className="h-3 w-3" /> Clics</p>
                    <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-white">{ clics }</p>
                </div>
                <div className="flex h-12 items-end gap-1" aria-hidden="true">
                    { [35, 55, 40, 70, 60, 85, 100].map((h, i)=>(
                        <span
                            key={ `${i}-${activo}` }
                            style={{ height: `${h}%`, animationDelay: `${i * 70}ms` }}
                            className={`w-2 origin-bottom rounded-full bg-gradient-to-t from-indigo-500 to-cyan-400 ${activo ? 'motion-safe:animate-grow' : 'opacity-40'}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

const PASOS = [
    { titulo: 'Pega', texto: 'Copia la dirección larga que quieres compartir y pégala en el campo.', Visual: VisualPega },
    { titulo: 'Personaliza', texto: 'Con tu cuenta eliges un alias fácil de recordar. Espacios y tildes se arreglan solos.', Visual: VisualPersonaliza },
    { titulo: 'Comparte', texto: 'Úsalo en tu CV, redes o mensajes y mira cómo suben los clics en tu panel.', Visual: VisualComparte },
];

const Steps = ()=>{
    const [ activo, setActivo ] = useState(0);
    const [ pausa, setPausa ] = useState(false);
    const [ auto ] = useState(()=> !reducirMovimiento());

    // Recorrido automático por los pasos (se pausa al pasar el ratón)
    useEffect(()=>{
        if(!auto || pausa) return;
        const id = setTimeout(()=> setActivo(a => (a + 1) % PASOS.length), DURACION);
        return ()=> clearTimeout(id);
    },[activo, pausa, auto]);

    return(
        <section id="como-funciona" className="dark scroll-mt-20 px-3 py-6 sm:px-4">
            <div className="relative isolate mx-auto max-w-[88rem] overflow-hidden rounded-[2.5rem] bg-zinc-950 px-4 py-24 text-white ring-1 ring-white/10 sm:py-28">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                    <div className="absolute -left-40 top-0 h-[32rem] w-[32rem] rounded-full bg-indigo-600/30 blur-[120px] motion-safe:animate-aurora" />
                    <div className="absolute -right-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-cyan-500/20 blur-[120px] motion-safe:animate-aurora-slow" />
                    <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black_20%,transparent_75%)]" />
                    <div className="absolute inset-0 bg-grain opacity-[0.07]" />
                </div>

                <div className="container-app">
                    <Reveal className="mx-auto max-w-2xl text-center">
                        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                            <span className="h-px w-6 bg-gradient-to-r from-transparent to-indigo-400" />
                            Cómo funciona
                            <span className="h-px w-6 bg-gradient-to-l from-transparent to-indigo-400" />
                        </p>
                        <h2 className="mt-5 text-balance text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">
                            Tres pasos.{" "}
                            <span className="text-gradient pr-1 font-display font-normal italic tracking-normal">Cero complicaciones</span>
                        </h2>
                        <p className="mt-5 text-lg text-zinc-400">De un enlace largo a uno corto, personalizado y medible en segundos.</p>
                    </Reveal>

                    <Reveal className="mt-16" onMouseEnter={ ()=> setPausa(true) } onMouseLeave={ ()=> setPausa(false) }>
                        {/* Barra de progreso del recorrido */}
                        <div className="mx-auto mb-10 hidden max-w-4xl grid-cols-3 gap-3 md:grid" aria-hidden="true">
                            { PASOS.map((p, i)=>(
                                <div key={ p.titulo } className="h-0.5 overflow-hidden rounded-full bg-white/10">
                                    <div
                                        key={ `${activo}-${pausa}` }
                                        className={`h-full origin-left rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300 ${
                                            i < activo ? 'scale-x-100' : i === activo
                                                ? (auto && !pausa ? 'animate-[progreso_4s_linear_both]' : 'scale-x-100')
                                                : 'scale-x-0'}`}
                                    />
                                </div>
                            ))}
                        </div>

                        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            { PASOS.map(({ titulo, texto, Visual }, i)=>{
                                const esActivo = i === activo;
                                return(
                                    <li key={ titulo } className="min-w-0">
                                        <button
                                            type="button"
                                            onClick={ ()=> setActivo(i) }
                                            onFocus={ ()=> setActivo(i) }
                                            aria-current={ esActivo ? 'step' : undefined }
                                            className={`group relative block h-full w-full rounded-3xl p-px text-left transition duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                                                esActivo
                                                    ? 'bg-gradient-to-b from-indigo-400/70 via-violet-400/30 to-cyan-300/50 shadow-[0_30px_80px_-30px_rgba(99,102,241,0.6)]'
                                                    : 'bg-white/10 hover:bg-white/20'}`}
                                        >
                                            <div className={`flex h-full flex-col rounded-[calc(1.5rem-1px)] p-6 transition duration-500 sm:p-7 ${esActivo ? 'bg-zinc-900' : 'bg-zinc-900/60'}`}>
                                                <div className="flex items-center justify-between">
                                                    <span className={`font-display text-5xl italic leading-none transition duration-500 ${esActivo ? 'text-gradient' : 'text-zinc-600'}`}>
                                                        0{ i + 1 }
                                                    </span>
                                                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition duration-500 ${esActivo ? 'bg-white text-zinc-950' : 'bg-white/5 text-zinc-500'}`}>
                                                        Paso { i + 1 }
                                                    </span>
                                                </div>
                                                <h3 className={`mt-6 text-2xl font-semibold tracking-tight transition duration-500 ${esActivo ? 'text-white' : 'text-zinc-300'}`}>{ titulo }</h3>
                                                <p className={`mt-2 text-sm leading-relaxed transition duration-500 ${esActivo ? 'text-zinc-300' : 'text-zinc-500'}`}>{ texto }</p>
                                                <div className={`mt-7 transition duration-700 ${esActivo ? 'opacity-100' : 'opacity-60 saturate-50'}`} aria-hidden="true">
                                                    <Visual activo={ esActivo } />
                                                </div>
                                            </div>
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>
                    </Reveal>
                </div>
            </div>
        </section>
    );
};

export default Steps;
