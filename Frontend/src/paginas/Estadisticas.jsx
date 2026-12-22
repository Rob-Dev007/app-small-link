import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiActivity, FiArrowUpRight, FiAward, FiBarChart2, FiCalendar, FiPlus } from 'react-icons/fi';

import clienteAxios from '../config/axios';
import authConfig from '../config/authConfig';
import SelectorEnlace from '../components/estadisticas/SelectorEnlace';
import GraficaClics from '../components/estadisticas/GraficaClics';
import ListaSitios from '../components/estadisticas/ListaSitios';
import { formatoDia, zonaHoraria } from '../helpers/fechas';

const PERIODOS = [7, 30, 90];
const formato = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

const Tarjeta = ({ titulo, accion, children, className = '' })=>(
    <section className={`rounded-3xl border border-zinc-900/10 bg-white/80 p-5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/60 sm:p-6 ${className}`}>
        <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">{ titulo }</h2>
            { accion }
        </div>
        { children }
    </section>
);

const Dato = ({ Icono, etiqueta, valor, detalle })=>(
    <div className="rounded-2xl border border-zinc-900/10 bg-white/70 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/50 sm:p-5">
        <dt className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
            <Icono aria-hidden="true" className="h-3.5 w-3.5" /> { etiqueta }
        </dt>
        <dd className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-zinc-950 dark:text-white sm:text-3xl">{ valor }</dd>
        { detalle && <dd className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">{ detalle }</dd> }
    </div>
);

const Esqueleto = ()=>(
    <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            { [0, 1, 2, 3].map((i)=> <div key={ i } className="h-28 rounded-2xl bg-zinc-900/5 dark:bg-white/5" />) }
        </div>
        <div className="h-80 rounded-3xl bg-zinc-900/5 dark:bg-white/5" />
    </div>
);

const SinEnlaces = ()=>(
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-zinc-900/15 bg-white/50 px-6 py-20 text-center backdrop-blur dark:border-white/15 dark:bg-zinc-900/30">
        <div aria-hidden="true" className="absolute left-1/2 top-10 h-40 w-40 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500/30 to-cyan-400/30 blur-3xl" />
        <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-xl shadow-primary/30">
            <FiBarChart2 className="h-7 w-7" />
        </span>
        <h2 className="relative mt-6 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Aún no hay nada que <span className="text-gradient font-display font-normal italic">medir</span>
        </h2>
        <p className="relative mx-auto mt-2 max-w-sm text-zinc-500 dark:text-zinc-400">
            Crea tu primer enlace y aquí verás cuántas veces se abre cada día y desde dónde llegan.
        </p>
        <Link to="/dashboard?nuevo=1" className="btn relative mt-8 h-11 rounded-xl bg-zinc-950 px-5 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
            <FiPlus className="h-4 w-4" /> Crear un enlace
        </Link>
    </div>
);

const Estadisticas = ()=>{
    const [ params, setParams ] = useSearchParams();
    const idParam = params.get('enlace');
    const dias = PERIODOS.includes(Number(params.get('dias'))) ? Number(params.get('dias')) : 30;

    const [ enlace, setEnlace ] = useState(null);
    const [ sinEnlaces, setSinEnlaces ] = useState(false);
    // Respuesta junto con la consulta a la que pertenece: si no coincide, se está cargando
    const [ respuesta, setRespuesta ] = useState({ clave: null, datos: null, error: '' });
    const [ errorEnlaces, setErrorEnlaces ] = useState('');
    const clave = enlace ? `${enlace._id}|${dias}` : null;
    const datos = respuesta.clave === clave ? respuesta.datos : null;
    const error = errorEnlaces || (respuesta.clave === clave ? respuesta.error : '');

    const cambiar = (cambios)=>{
        const nuevos = new URLSearchParams(params);
        Object.entries(cambios).forEach(([ k, v ])=> nuevos.set(k, v));
        setParams(nuevos, { replace: true });
    };

    // Enlace elegido: el de la URL o, si no hay (o no es tuyo), el más reciente
    useEffect(()=>{
        if(enlace && enlace._id === idParam) return;
        let vigente = true;
        (async ()=>{
            try {
                if(idParam){
                    const { data } = await clienteAxios.get(`/urls/${idParam}`, authConfig());
                    if(vigente) setEnlace(data);
                    return;
                }
            } catch { /* sigue con el más reciente */ }
            try {
                const { data } = await clienteAxios.get('/urls?limit=1', authConfig());
                if(!vigente) return;
                if(!data.urls.length){ setSinEnlaces(true); return; }
                setEnlace(data.urls[0]);
                cambiar({ enlace: data.urls[0]._id });
            } catch {
                if(vigente) setErrorEnlaces('No se pudieron cargar tus enlaces. Inténtalo de nuevo.');
            }
        })();
        return ()=> { vigente = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[idParam]);

    useEffect(()=>{
        if(!enlace) return;
        let vigente = true;
        const consulta = `${enlace._id}|${dias}`;
        const query = new URLSearchParams({ dias, tz: zonaHoraria() });
        clienteAxios.get(`/estadisticas/enlaces/${enlace._id}?${query}`, authConfig())
            .then(({ data })=> vigente && setRespuesta({ clave: consulta, datos: data, error: '' }))
            .catch(()=> vigente && setRespuesta({ clave: consulta, datos: null, error: 'No se pudieron cargar las estadísticas. Inténtalo de nuevo.' }));
        return ()=> { vigente = false; };
    },[enlace, dias]);

    const mejorDia = datos?.total ? datos.dias.reduce((a, b)=> (b.clics > a.clics ? b : a)) : null;
    const codigo = enlace?.customUrl || enlace?.shortUrlId;
    const enlaceCorto = enlace ? `${import.meta.env.VITE_BACKEND_URL}/${codigo}` : '';

    return(
        <div className="animate-fade-up space-y-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Rendimiento de tus enlaces</p>
                    <h1 className="mt-1.5 text-4xl font-semibold tracking-[-0.04em] text-zinc-950 dark:text-white sm:text-5xl">
                        Tus <span className="text-gradient pr-1 font-display font-normal italic tracking-normal">estadísticas</span>
                    </h1>
                </div>

                { !sinEnlaces && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <SelectorEnlace seleccionado={ enlace } onElegir={ (url)=> { setEnlace(url); cambiar({ enlace: url._id }); } } />
                        <div role="group" aria-label="Periodo" className="flex h-12 shrink-0 items-center rounded-xl border border-zinc-900/10 bg-white/80 p-1 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
                            { PERIODOS.map((p)=>(
                                <button
                                    key={ p }
                                    type="button"
                                    onClick={ ()=> cambiar({ dias: p }) }
                                    aria-pressed={ dias === p }
                                    className={`h-full flex-1 rounded-lg px-3.5 text-sm font-medium transition sm:flex-none ${dias === p
                                        ? 'bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                                        : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'}`}
                                >
                                    { p } días
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            { sinEnlaces ? <SinEnlaces /> : error ? (
                <p role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-center text-sm text-red-700 dark:text-red-300">{ error }</p>
            ) : !datos ? <Esqueleto /> : (
                <>
                    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
                        <Dato Icono={ FiBarChart2 } etiqueta={ `Clics · ${dias} días` } valor={ formato.format(datos.total) } />
                        <Dato Icono={ FiActivity } etiqueta="Promedio diario" valor={ formato.format(datos.total / dias) } />
                        <Dato
                            Icono={ FiAward }
                            etiqueta="Mejor día"
                            valor={ mejorDia ? formato.format(mejorDia.clics) : '—' }
                            detalle={ mejorDia ? formatoDia(mejorDia.fecha, { weekday: 'long', day: 'numeric', month: 'short' }) : 'Sin clics todavía' }
                        />
                        <Dato Icono={ FiCalendar } etiqueta="Clics históricos" valor={ formato.format(enlace.clicks ?? 0) } detalle="Desde que lo creaste" />
                    </dl>

                    <Tarjeta
                        titulo="Clics por día"
                        accion={ <span className="text-xs text-zinc-500 dark:text-zinc-400">Últimos { dias } días</span> }
                    >
                        <GraficaClics dias={ datos.dias } />
                        { datos.total === 0 && (
                            <p className="mt-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
                                Aún no hay clics en este periodo. Comparte <span className="font-medium text-zinc-700 dark:text-zinc-300">/{ codigo }</span> para empezar a verlos.
                            </p>
                        )}
                    </Tarjeta>

                    <div className="grid gap-6 lg:grid-cols-5">
                        <Tarjeta titulo="De dónde llegan" className="lg:col-span-3">
                            <ListaSitios sitios={ datos.sitios } total={ datos.total } />
                        </Tarjeta>

                        <section className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 p-6 text-white ring-1 ring-white/10 lg:col-span-2">
                            <div aria-hidden="true" className="absolute -right-12 -top-16 -z-10 h-44 w-44 rounded-full bg-indigo-500/50 blur-3xl" />
                            <div aria-hidden="true" className="absolute -bottom-16 -left-10 -z-10 h-40 w-40 rounded-full bg-cyan-400/25 blur-3xl" />
                            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-grain opacity-[0.08]" />
                            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-white/50">Este enlace</h2>
                            <p className="mt-3 truncate text-2xl font-semibold tracking-tight">/{ codigo }</p>
                            <p className="mt-1 truncate text-sm text-white/60" title={ enlace.urlDestino }>→ { enlace.urlDestino }</p>
                            { enlace.descripcion && <p className="mt-4 line-clamp-3 text-sm text-white/80">{ enlace.descripcion }</p> }
                            { enlace.createdAt && (
                                <p className="mt-4 text-xs text-white/50">
                                    Creado el { new Date(enlace.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) }
                                </p>
                            )}
                            <a href={ enlaceCorto } target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200">
                                Abrir enlace <FiArrowUpRight className="h-4 w-4" />
                            </a>
                        </section>
                    </div>

                    <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">
                        Por privacidad solo guardamos la fecha y el sitio de origen de cada visita: nunca la IP ni el navegador de quien lo abre.
                        Las visitas anteriores al registro detallado solo cuentan en los clics históricos.
                    </p>
                </>
            )}
        </div>
    );
};

export default Estadisticas;
