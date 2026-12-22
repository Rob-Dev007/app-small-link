import { useState } from "react";
import { formatoDia } from "../../helpers/fechas";

const formato = new Intl.NumberFormat('es-ES');

const INTERVALOS = 4;

// Paso "redondo" del eje Y para que el tope quede justo por encima del máximo
const escala = (maximo)=>{
    if(maximo <= 0) return { paso: 1, tope: INTERVALOS };
    const bruto = maximo / INTERVALOS;
    const magnitud = 10 ** Math.floor(Math.log10(bruto));
    const paso = Math.max(1, Math.ceil([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((f)=> f * magnitud).find((v)=> v >= bruto - 1e-9)));
    return { paso, tope: paso * INTERVALOS };
};

// Columnas de clics por día. Una sola serie: sin leyenda.
// Tooltip al pasar el ratón y tabla oculta para lectores de pantalla.
const GraficaClics = ({ dias })=>{
    const [ activo, setActivo ] = useState(null);
    const { paso, tope } = escala(Math.max(...dias.map((d)=> d.clics)));
    const n = dias.length;
    const separacion = n > 45 ? 'gap-px' : 'gap-[2px] sm:gap-1';
    const etiquetasX = [0, Math.floor((n - 1) / 2), n - 1];
    const actual = activo !== null ? dias[activo] : null;

    return(
        <div>
            <div className="relative h-56 sm:h-64">
                {/* Rejilla y eje Y, discretos */}
                { Array.from({ length: INTERVALOS + 1 }, (_, i)=> tope - i * paso).map((v)=>(
                    <div key={ v } className="absolute inset-x-0 flex h-0 items-center gap-3" style={{ bottom: `${(v / tope) * 100}%` }}>
                        <span className="w-8 shrink-0 text-right text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">{ formato.format(v) }</span>
                        <span className={`h-px flex-1 ${v === 0 ? 'bg-zinc-900/15 dark:bg-white/15' : 'bg-zinc-900/[0.06] dark:bg-white/[0.06]'}`} />
                    </div>
                ))}

                <div className={`absolute inset-y-0 left-11 right-0 flex items-end ${separacion}`} onMouseLeave={ ()=> setActivo(null) }>
                    { dias.map((d, i)=>(
                        <div
                            key={ d.fecha }
                            className="group relative flex h-full flex-1 items-end"
                            onMouseEnter={ ()=> setActivo(i) }
                            aria-hidden="true"
                        >
                            <div
                                className={`w-full rounded-t-[4px] transition-[height,background-color] duration-500 ${d.clics === 0
                                    ? 'bg-zinc-900/[0.06] dark:bg-white/[0.06]'
                                    : activo === null || activo === i
                                        ? 'bg-primary dark:bg-primary-light'
                                        : 'bg-primary/40 dark:bg-primary-light/40'}`}
                                style={{ height: d.clics === 0 ? '2px' : `${Math.max(2, (d.clics / tope) * 100)}%` }}
                            />
                        </div>
                    ))}
                </div>

                { actual && (
                    <div
                        className="pointer-events-none absolute z-10 whitespace-nowrap rounded-xl border border-zinc-900/10 bg-white px-3 py-2 text-xs shadow-lg dark:border-white/10 dark:bg-zinc-900"
                        style={{
                            left: `calc(2.75rem + (100% - 2.75rem) * ${(activo + 0.5) / n})`,
                            bottom: `calc(${(actual.clics / tope) * 100}% + 10px)`,
                            transform: `translateX(${activo < n * 0.2 ? '-10%' : activo > n * 0.8 ? '-90%' : '-50%'})`,
                        }}
                    >
                        <p className="text-zinc-500 dark:text-zinc-400">{ formatoDia(actual.fecha, { weekday: 'short', day: 'numeric', month: 'short' }) }</p>
                        <p className="mt-0.5 font-semibold tabular-nums text-zinc-950 dark:text-white">
                            { formato.format(actual.clics) } { actual.clics === 1 ? 'clic' : 'clics' }
                        </p>
                    </div>
                )}
            </div>

            <div className="relative ml-11 mt-2 h-4 text-[11px] text-zinc-400 dark:text-zinc-500" aria-hidden="true">
                { etiquetasX.map((i, k)=>(
                    <span key={ i } className={`absolute ${k === 0 ? 'left-0' : k === 2 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>
                        { k === 2 ? 'Hoy' : formatoDia(dias[i].fecha) }
                    </span>
                ))}
            </div>

            {/* Una <table> ignora la altura de sr-only: va dentro de un div */}
            <div className="sr-only">
            <table>
                <caption>Clics por día</caption>
                <thead><tr><th scope="col">Día</th><th scope="col">Clics</th></tr></thead>
                <tbody>
                    { dias.map((d)=>(
                        <tr key={ d.fecha }><td>{ formatoDia(d.fecha, { day: 'numeric', month: 'long' }) }</td><td>{ d.clics }</td></tr>
                    ))}
                </tbody>
            </table>
            </div>
        </div>
    );
};

export default GraficaClics;
