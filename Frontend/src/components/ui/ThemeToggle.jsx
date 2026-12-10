import { FiSun, FiMoon, FiMonitor } from "react-icons/fi";
import UseTheme from "../../hooks/UseTheme";

const OPCIONES = [
    { valor: 'light', etiqueta: 'Tema claro', Icono: FiSun },
    { valor: 'dark', etiqueta: 'Tema oscuro', Icono: FiMoon },
    { valor: 'system', etiqueta: 'Tema del sistema', Icono: FiMonitor },
];

const ThemeToggle = ()=>{
    const { preferencia, cambiarTema } = UseTheme();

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
