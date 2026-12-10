import Reveal from "../ui/Reveal";

// Encabezado de sección: etiqueta, título (con acento opcional en serif) y texto
const SectionHeading = ({ etiqueta, titulo, acento, children, className = "" })=>(
    <Reveal className={`mx-auto max-w-2xl text-center ${className}`}>
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-primary dark:to-primary-light" />
            { etiqueta }
            <span className="h-px w-6 bg-gradient-to-l from-transparent to-primary dark:to-primary-light" />
        </p>
        <h2 className="mt-5 text-balance text-4xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white sm:text-5xl">
            { titulo }{ acento && <> <span className="text-gradient font-display text-[1.12em] font-normal italic tracking-normal">{ acento }</span></> }
        </h2>
        { children && <p className="mt-5 text-pretty text-lg text-zinc-600 dark:text-zinc-400">{ children }</p> }
    </Reveal>
);

export default SectionHeading;
