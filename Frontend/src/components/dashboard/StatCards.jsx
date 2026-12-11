import { FiBarChart2, FiLink, FiTrendingUp } from "react-icons/fi";

const formato = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

// Totales de todos los enlaces del usuario
const StatCards = ({ resumen })=>{
    if(!resumen) return null;
    const { enlaces, clics } = resumen;
    const promedio = enlaces ? clics / enlaces : 0;

    const datos = [
        { Icono: FiLink, etiqueta: 'Enlaces', valor: formato.format(enlaces) },
        { Icono: FiBarChart2, etiqueta: 'Clics totales', valor: formato.format(clics) },
        { Icono: FiTrendingUp, etiqueta: 'Clics por enlace', valor: formato.format(promedio) },
    ];

    return(
        <dl className="grid grid-cols-3 gap-2 sm:gap-4">
            { datos.map(({ Icono, etiqueta, valor })=>(
                <div key={ etiqueta } className="relative overflow-hidden rounded-2xl border border-zinc-900/10 bg-white/70 p-3.5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/50 sm:p-5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
                        <Icono aria-hidden="true" className="hidden h-3.5 w-3.5 sm:block" /> { etiqueta }
                    </dt>
                    <dd className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight text-zinc-950 dark:text-white sm:mt-2 sm:text-3xl">
                        { valor }
                    </dd>
                </div>
            ))}
        </dl>
    );
};

export default StatCards;
