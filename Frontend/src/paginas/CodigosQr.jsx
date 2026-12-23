import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiDownload, FiGrid, FiMaximize2, FiPlus, FiSearch } from 'react-icons/fi';

import SearchBar from '../components/dashboard/SearchBar';
import Pagination from '../components/pagination';
import CodigoQr from '../components/qr/CodigoQr';
import QrModal from '../components/qr/QrModal';
import { descargarQr } from '../helpers/qr';
import { codigoDe, enlaceCortoDe } from '../helpers/enlaceCorto';
import useUrl from '../hooks/useUrl';

const botonDescarga = "btn h-9 min-w-0 flex-1 gap-1 rounded-xl px-2 border border-zinc-900/10 bg-white/80 text-xs text-zinc-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10";

const TarjetaQr = ({ url, onAmpliar })=>{
    const codigo = codigoDe(url);

    return(
        <article className="group flex min-w-0 flex-col rounded-3xl border border-zinc-900/10 bg-white/80 p-2.5 backdrop-blur-xl sm:p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-16px_rgba(24,24,27,0.2)] dark:border-white/10 dark:bg-zinc-900/60 dark:hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.9)]">
            <button
                type="button"
                onClick={ ()=> onAmpliar(url) }
                className="relative overflow-hidden rounded-2xl bg-white p-2 ring-1 ring-inset ring-zinc-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={ `Ampliar el código QR de /${codigo}` }
            >
                <CodigoQr valor={ enlaceCortoDe(url) } titulo={ `Código QR de /${codigo}` } />
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-zinc-950/0 opacity-0 transition [@media(hover:hover)]:group-hover:bg-zinc-950/40 [@media(hover:hover)]:group-hover:opacity-100">
                    <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 shadow-lg">
                        <FiMaximize2 className="h-3.5 w-3.5" /> Ampliar
                    </span>
                </span>
            </button>

            <div className="mt-3 min-w-0 px-1 sm:mt-4">
                <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white sm:text-base">/{ codigo }</p>
                <p className="mt-0.5 truncate text-xs text-zinc-500 sm:text-sm dark:text-zinc-400" title={ url.urlDestino }>→ { url.urlDestino }</p>
            </div>

            <div className="mt-3 flex gap-1.5 sm:mt-4 sm:gap-2">
                <button type="button" onClick={ ()=> descargarQr(url, 'png') } className={ botonDescarga } aria-label={ `Descargar QR de /${codigo} en PNG` }>
                    <FiDownload className="h-3.5 w-3.5" /> PNG
                </button>
                <button type="button" onClick={ ()=> descargarQr(url, 'svg') } className={ botonDescarga } aria-label={ `Descargar QR de /${codigo} en SVG` }>
                    <FiDownload className="h-3.5 w-3.5" /> SVG
                </button>
            </div>
        </article>
    );
};

const Esqueleto = ()=>(
    <div className="animate-pulse rounded-3xl border border-zinc-900/10 bg-white/60 p-4 dark:border-white/10 dark:bg-zinc-900/40">
        <div className="aspect-square rounded-2xl bg-zinc-900/5 dark:bg-white/10" />
        <div className="mt-4 h-4 w-28 rounded-full bg-zinc-900/5 dark:bg-white/10" />
        <div className="mt-2 h-3 w-40 rounded-full bg-zinc-900/5 dark:bg-white/10" />
        <div className="mt-4 h-9 rounded-xl bg-zinc-900/5 dark:bg-white/10" />
    </div>
);

const CodigosQr = ()=>{
    const { urlRecortada, search, setSearch, total, cargandoUrls } = useUrl();
    const [ ampliado, setAmpliado ] = useState(null);
    const buscador = useRef(null);
    const cerrar = useCallback(()=> setAmpliado(null), []);

    // Atajo "/" para buscar, como en Enlaces
    useEffect(()=>{
        const alPulsar = (e)=>{
            if(ampliado || e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
            const t = e.target;
            if(t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
            e.preventDefault();
            buscador.current?.focus();
        };
        document.addEventListener('keydown', alPulsar);
        return ()=> document.removeEventListener('keydown', alPulsar);
    },[ampliado]);

    const buscando = search.trim() !== '';
    const sinEnlaces = !cargandoUrls && !buscando && urlRecortada.length === 0;

    return(
        <div className="animate-fade-up">
            <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Del enlace al papel en un clic</p>
                <h1 className="mt-1.5 text-4xl font-semibold tracking-[-0.04em] text-zinc-950 dark:text-white sm:text-5xl">
                    Códigos <span className="text-gradient pr-1 font-display font-normal italic tracking-normal">QR</span>
                </h1>
            </div>

            { sinEnlaces ? (
                <div className="relative mt-8 overflow-hidden rounded-3xl border border-dashed border-zinc-900/15 bg-white/50 px-6 py-20 text-center backdrop-blur dark:border-white/15 dark:bg-zinc-900/30">
                    <div aria-hidden="true" className="absolute left-1/2 top-10 h-40 w-40 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500/30 to-cyan-400/30 blur-3xl" />
                    <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-xl shadow-primary/30">
                        <FiGrid className="h-7 w-7" />
                    </span>
                    <h2 className="relative mt-6 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                        Tu primer QR <span className="text-gradient font-display font-normal italic">te espera</span>
                    </h2>
                    <p className="relative mx-auto mt-2 max-w-sm text-zinc-500 dark:text-zinc-400">
                        Cada enlace que crees tendrá su código QR listo para descargar e imprimir.
                    </p>
                    <Link to="/dashboard?nuevo=1" className="btn relative mt-8 h-11 rounded-xl bg-zinc-950 px-5 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
                        <FiPlus className="h-4 w-4" /> Crear un enlace
                    </Link>
                </div>
            ) : (
                <>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="flex-1">
                            <SearchBar ref={ buscador } value={ search } onChange={ e => setSearch(e.target.value) } onLimpiar={ ()=> setSearch('') } />
                        </div>
                        { !cargandoUrls && (
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 sm:w-40 sm:text-right">
                                { buscando
                                    ? `${total} ${total === 1 ? 'resultado' : 'resultados'}`
                                    : `${total} ${total === 1 ? 'código' : 'códigos'}` }
                            </p>
                        )}
                    </div>

                    { !cargandoUrls && buscando && urlRecortada.length === 0 ? (
                        <div className="mt-6 rounded-3xl border border-zinc-900/10 bg-white/50 px-6 py-16 text-center backdrop-blur dark:border-white/10 dark:bg-zinc-900/30">
                            <FiSearch className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-600" />
                            <h2 className="mt-4 font-semibold text-zinc-950 dark:text-white">Sin resultados para “{ search }”</h2>
                            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Prueba con otro alias.</p>
                            <button type="button" onClick={ ()=> setSearch('') } className="btn-secondary mt-6 rounded-xl">Limpiar búsqueda</button>
                        </div>
                    ) : (
                        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                            { cargandoUrls
                                ? [0, 1, 2].map((i)=> <Esqueleto key={ i } />)
                                : urlRecortada.map((url)=> <TarjetaQr key={ url._id } url={ url } onAmpliar={ setAmpliado } />) }
                        </div>
                    )}

                    <Pagination />
                </>
            )}

            { ampliado && <QrModal url={ ampliado } onClose={ cerrar } /> }
        </div>
    );
};

export default CodigosQr;
