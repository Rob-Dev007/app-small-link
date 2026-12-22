import { FiCornerDownRight, FiGlobe } from "react-icons/fi";

const formato = new Intl.NumberFormat('es-ES');
const porcentaje = new Intl.NumberFormat('es-ES', { style: 'percent', maximumFractionDigits: 0 });

// Sitios desde los que llegan las visitas. null = visita directa o sin origen.
const ListaSitios = ({ sitios, total })=>{
    if(!sitios.length){
        return(
            <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Cuando alguien abra tu enlace verás aquí desde qué sitio llegó.
            </p>
        );
    }

    const maximo = sitios[0].clics;

    return(
        <ul className="space-y-4">
            { sitios.map(({ sitio, clics })=>(
                <li key={ sitio ?? 'directo' }>
                    <div className="flex items-center gap-3 text-sm">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-900/5 text-zinc-500 dark:bg-white/10 dark:text-zinc-400" aria-hidden="true">
                            { sitio ? <FiGlobe className="h-3.5 w-3.5" /> : <FiCornerDownRight className="h-3.5 w-3.5" /> }
                        </span>
                        <span className="min-w-0 flex-1 truncate font-medium text-zinc-800 dark:text-zinc-200" title={ sitio ?? undefined }>
                            { sitio ? sitio.replace(/^www\./, '') : 'Directo o desconocido' }
                        </span>
                        <span className="tabular-nums font-semibold text-zinc-950 dark:text-white">{ formato.format(clics) }</span>
                        <span className="w-10 text-right text-xs tabular-nums text-zinc-500 dark:text-zinc-400">{ porcentaje.format(clics / total) }</span>
                    </div>
                    <div className="ml-10 mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-900/5 dark:bg-white/10" aria-hidden="true">
                        <div className="h-full rounded-full bg-primary transition-[width] duration-700 dark:bg-primary-light" style={{ width: `${Math.max(3, (clics / maximo) * 100)}%` }} />
                    </div>
                </li>
            ))}
        </ul>
    );
};

export default ListaSitios;
