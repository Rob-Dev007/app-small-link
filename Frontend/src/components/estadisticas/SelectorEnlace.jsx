import { useEffect, useRef, useState } from "react";
import { FiCheck, FiChevronDown, FiSearch } from "react-icons/fi";
import clienteAxios from "../../config/axios";
import authConfig from "../../config/authConfig";

const codigoDe = (url)=> url?.customUrl || url?.shortUrlId;

// Desplegable con buscador para elegir el enlace del que ver estadísticas
const SelectorEnlace = ({ seleccionado, onElegir })=>{
    const [ abierto, setAbierto ] = useState(false);
    const [ busqueda, setBusqueda ] = useState('');
    // Resultados junto con la búsqueda a la que responden: si no coincide, se está cargando
    const [ respuesta, setRespuesta ] = useState({ busqueda: null, urls: [] });
    const resultados = respuesta.urls;
    const cargando = abierto && respuesta.busqueda !== busqueda;
    const contenedor = useRef(null);
    const entrada = useRef(null);

    useEffect(()=>{
        if(!abierto) return;
        let vigente = true;
        const t = setTimeout(async ()=>{
            try {
                const params = new URLSearchParams({ limit: 20, search: busqueda });
                const { data } = await clienteAxios.get(`/urls?${params}`, authConfig());
                if(vigente) setRespuesta({ busqueda, urls: data.urls });
            } catch {
                if(vigente) setRespuesta({ busqueda, urls: [] });
            }
        }, 250);
        return ()=> { vigente = false; clearTimeout(t); };
    },[abierto, busqueda]);

    useEffect(()=>{
        if(!abierto) return;
        entrada.current?.focus();
        const fuera = (e)=> { if(!contenedor.current?.contains(e.target)) setAbierto(false); };
        const escape = (e)=> { if(e.key === 'Escape') setAbierto(false); };
        document.addEventListener('mousedown', fuera);
        document.addEventListener('keydown', escape);
        return ()=> {
            document.removeEventListener('mousedown', fuera);
            document.removeEventListener('keydown', escape);
        };
    },[abierto]);

    const elegir = (url)=>{
        onElegir(url);
        setAbierto(false);
        setBusqueda('');
    };

    return(
        <div ref={ contenedor } className="relative w-full sm:w-80">
            <button
                type="button"
                onClick={ ()=> setAbierto((v)=> !v) }
                aria-haspopup="listbox"
                aria-expanded={ abierto }
                className="flex h-12 w-full items-center gap-3 rounded-xl border border-zinc-900/10 bg-white/80 px-3.5 text-left shadow-sm backdrop-blur transition hover:border-zinc-900/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 dark:border-white/10 dark:bg-zinc-900/60 dark:hover:border-white/20"
            >
                <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Enlace</span>
                    <span className="block truncate text-sm font-semibold text-zinc-950 dark:text-white">
                        { seleccionado ? `/${codigoDe(seleccionado)}` : 'Elige un enlace' }
                    </span>
                </span>
                <FiChevronDown className={`h-4 w-4 shrink-0 text-zinc-400 transition ${abierto ? 'rotate-180' : ''}`} />
            </button>

            { abierto && (
                <div className="absolute left-0 right-0 z-20 mt-2 origin-top animate-fade-up overflow-hidden rounded-2xl border border-zinc-900/10 bg-white shadow-[0_24px_60px_-20px_rgba(24,24,27,0.35)] dark:border-white/10 dark:bg-zinc-900">
                    <label className="flex items-center gap-2 border-b border-zinc-900/5 px-3.5 dark:border-white/10">
                        <FiSearch className="h-4 w-4 text-zinc-400" />
                        <span className="sr-only">Buscar enlace</span>
                        <input
                            ref={ entrada }
                            value={ busqueda }
                            onChange={ (e)=> setBusqueda(e.target.value) }
                            placeholder="Buscar por alias…"
                            className="h-11 flex-1 bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-white"
                        />
                    </label>
                    <ul role="listbox" aria-label="Enlaces" className="max-h-72 overflow-y-auto p-1.5">
                        { cargando && !resultados.length && <li className="px-3 py-6 text-center text-sm text-zinc-500">Cargando…</li> }
                        { !cargando && !resultados.length && <li className="px-3 py-6 text-center text-sm text-zinc-500">No hay enlaces con ese alias</li> }
                        { resultados.map((url)=>{
                            const activo = url._id === seleccionado?._id;
                            return(
                                <li key={ url._id } role="option" aria-selected={ activo }>
                                    <button
                                        type="button"
                                        onClick={ ()=> elegir(url) }
                                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-zinc-900/5 dark:hover:bg-white/5 ${activo ? 'bg-zinc-900/5 dark:bg-white/5' : ''}`}
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-semibold text-zinc-950 dark:text-white">/{ codigoDe(url) }</span>
                                            <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{ url.urlDestino }</span>
                                        </span>
                                        <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">{ url.clicks ?? 0 }</span>
                                        { activo && <FiCheck className="h-4 w-4 text-primary dark:text-primary-light" /> }
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default SelectorEnlace;
