import { FiSun, FiMoon, FiMonitor } from "react-icons/fi";
import UseTheme from "../../hooks/UseTheme";

const OPCIONES = [
    { valor: 'light', etiqueta: 'Tema claro', corto: 'Claro', Icono: FiSun },
    { valor: 'dark', etiqueta: 'Tema oscuro', corto: 'Oscuro', Icono: FiMoon },
    { valor: 'system', etiqueta: 'Tema del sistema', corto: 'Sistema', Icono: FiMonitor },
];

// grande: versión a todo el ancho con texto, para el menú móvil
const ThemeToggle = ({ grande = false })=>{
    const { preferencia, cambiarTema } = UseTheme();

    if(grande){
        return(
            <div role="group" aria-label="Tema" className="grid grid-cols-3 gap-1 rounded-2xl border border-zinc-900/10 bg-zinc-900/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.04]">
                {OPCIONES.map(({ valor, corto, Icono })=>(
                    <button
                        key={ valor }
                        type="button"
                        aria-pressed={ preferencia === valor }
                        onClick={ ()=> cambiarTema(valor) }
                        className={`flex h-16 flex-col items-center justify-center gap-1 rounded-xl text-sm font-medium transition ${
                            preferencia === valor
                                ? 'bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-900/10 dark:bg-zinc-800 dark:text-white dark:ring-white/10'
                                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                        }`}
                    >
                        <Icono aria-hidden="true" className="h-5 w-5" />
                        { corto }
                    </button>
                ))}
            </div>
        );
    }

    return(
        <div role="group" aria-label="Tema" className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {OPCIONES.map(({ valor, etiqueta, Icono })=>(
                <button
                    key={ valor }
                    type="button"
                    title={ etiqueta }
                    aria-label={ etiqueta }
                    aria-pressed={ preferencia === valor }
                    onClick={ ()=> cambiarTema(valor) }
                    className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                        preferencia === valor
                            ? 'bg-slate-100 text-slate-900 dark:bg-zinc-700 dark:text-white'
                            : 'text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-200'
                    }`}
                >
                    <Icono className="h-3.5 w-3.5" />
                </button>
            ))}
        </div>
    );
};

export default ThemeToggle;
