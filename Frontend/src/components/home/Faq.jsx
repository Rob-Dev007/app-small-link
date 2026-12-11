import { FiPlus } from "react-icons/fi";
import Reveal from "../ui/Reveal";
import SectionHeading from "./SectionHeading";

const PREGUNTAS = [
    { p: '¿De verdad es gratis?', r: 'Sí. Acortar sin cuenta y usar el panel con cuenta no cuesta nada, y no hay anuncios.' },
    { p: '¿Cuánto duran los enlaces?', r: 'Los que creas sin cuenta caducan a las 24 horas. Los de tu cuenta no caducan: siguen funcionando hasta que los elimines.' },
    { p: '¿Puedo cambiar a dónde lleva un enlace?', r: 'Sí. Desde el panel editas el destino, el alias o la descripción, y quien ya tenga el enlace llegará a la nueva página.' },
    { p: '¿Qué datos guardan de quien abre mis enlaces?', r: 'Solo la fecha de la visita y el sitio desde el que llegó (por ejemplo, linkedin.com). No guardamos la dirección IP ni el navegador.' },
    { p: '¿Qué puedo usar en un alias?', r: 'Letras, números, puntos, guiones y guiones bajos, hasta 50 caracteres. Si escribes espacios o tildes, se convierten solos al formato válido.' },
];

const Faq = ()=>(
    <section id="preguntas" className="scroll-mt-20 border-t border-zinc-900/5 py-24 dark:border-white/5 sm:py-32">
        <div className="container-app grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <SectionHeading etiqueta="Preguntas" titulo="Lo que suelen" acento="preguntar" className="lg:mx-0 lg:text-left" />

            <Reveal className="divide-y divide-zinc-900/10 border-y border-zinc-900/10 dark:divide-white/10 dark:border-white/10">
                { PREGUNTAS.map(({ p, r })=>(
                    <details key={ p } className="group py-1 [&_summary::-webkit-details-marker]:hidden">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-lg py-5 text-left text-lg font-medium text-zinc-950 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 dark:text-white">
                            { p }
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-900/10 transition duration-300 group-open:rotate-45 group-open:bg-zinc-950 group-open:text-white dark:border-white/15 dark:group-open:bg-white dark:group-open:text-zinc-950">
                                <FiPlus className="h-4 w-4" />
                            </span>
                        </summary>
                        <p className="pb-6 pr-12 text-zinc-600 dark:text-zinc-400">{ r }</p>
                    </details>
                ))}
            </Reveal>
        </div>
    </section>
);

export default Faq;
