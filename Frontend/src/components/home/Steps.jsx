import Reveal from "../ui/Reveal";
import SectionHeading from "./SectionHeading";

const PASOS = [
    { titulo: 'Pega', texto: 'Copia la dirección larga que quieres compartir y pégala en el campo.' },
    { titulo: 'Personaliza', texto: 'Con tu cuenta eliges un alias fácil de recordar y añades una nota.' },
    { titulo: 'Comparte', texto: 'Úsalo donde quieras. Cada visita suma un clic en tu panel.' },
];

const Steps = ()=>(
    <section id="como-funciona" className="relative scroll-mt-20 border-y border-zinc-900/5 bg-white py-24 dark:border-white/5 dark:bg-zinc-900/30 sm:py-32">
        <div className="container-app">
            <SectionHeading etiqueta="Cómo funciona" titulo="De enlace largo a enlace corto" acento="en segundos" />

            <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
                <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-9 hidden h-px bg-gradient-to-r from-transparent via-zinc-300 to-transparent dark:via-zinc-700 md:block" />
                { PASOS.map((p, i)=>(
                    <Reveal as="li" key={ p.titulo } delay={ i * 120 } className="relative text-center">
                        <span className="relative mx-auto flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border border-zinc-900/10 bg-white shadow-lg shadow-zinc-900/5 dark:border-white/10 dark:bg-zinc-900">
                            <span className="text-gradient font-display text-4xl italic">{ i + 1 }</span>
                        </span>
                        <h3 className="mt-6 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">{ p.titulo }</h3>
                        <p className="mx-auto mt-2 max-w-xs text-zinc-600 dark:text-zinc-400">{ p.texto }</p>
                    </Reveal>
                ))}
            </ol>
        </div>
    </section>
);

export default Steps;
