import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiLink, FiPlus, FiSearch } from 'react-icons/fi';

import LinkCard from '../components/LinkCard';
import LinkModal from '../components/LinkModal';
import Pagination from "../components/pagination";
import DashboardHeading from '../components/dashboard/DashboardHeading';
import StatCards from '../components/dashboard/StatCards';
import SearchBar from '../components/dashboard/SearchBar';
import useUrl from '../hooks/useUrl';
import UseAuth from '../hooks/UseAuth';
import checkUrl from '../helpers/checkUrl';
import { normalizarAlias, aliasFinal } from '../helpers/aliasUrl';
import { toast } from '../helpers/toast';

const VACIO = { urlDestino: '', customUrl: '', descripcion: '' };

const Esqueleto = ()=>(
    <div className="flex animate-pulse gap-4 rounded-2xl border border-zinc-900/10 bg-white/60 p-5 dark:border-white/10 dark:bg-zinc-900/40">
        <div className="hidden h-11 w-11 rounded-xl bg-zinc-900/5 dark:bg-white/10 sm:block" />
        <div className="flex-1 space-y-3">
            <div className="h-4 w-40 rounded-full bg-zinc-900/5 dark:bg-white/10" />
            <div className="h-3 w-3/4 rounded-full bg-zinc-900/5 dark:bg-white/10" />
            <div className="h-3 w-24 rounded-full bg-zinc-900/5 dark:bg-white/10" />
        </div>
        <div className="hidden w-32 space-y-2 sm:block">
            <div className="ml-auto h-6 w-10 rounded-lg bg-zinc-900/5 dark:bg-white/10" />
            <div className="h-1 w-full rounded-full bg-zinc-900/5 dark:bg-white/10" />
        </div>
    </div>
);

const EstadoVacio = ({ onCrear })=>(
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-zinc-900/15 bg-white/50 px-6 py-20 text-center backdrop-blur dark:border-white/15 dark:bg-zinc-900/30">
        <div aria-hidden="true" className="absolute left-1/2 top-10 h-40 w-40 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500/30 to-cyan-400/30 blur-3xl" />
        <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-xl shadow-primary/30">
            <FiLink className="h-7 w-7" />
        </span>
        <h2 className="relative mt-6 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Tu primer enlace <span className="text-gradient font-display font-normal italic">empieza aquí</span>
        </h2>
        <p className="relative mx-auto mt-2 max-w-sm text-zinc-500 dark:text-zinc-400">
            Crea un enlace corto, ponle un alias fácil de recordar y mira cuántas veces se abre.
        </p>
        <button type="button" onClick={ onCrear } className="btn relative mt-8 h-11 rounded-xl bg-zinc-950 px-5 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
            <FiPlus className="h-4 w-4" /> Crear mi primer enlace
        </button>
    </div>
);

const Dashboard = ()=>{
    const [ mostrarForm, setMostrarForm ] = useState(false);
    const [ formData, setFormData ] = useState(VACIO);
    const [ id, setId ] = useState(null);
    const [ alerta, setAlerta ] = useState({});
    const [ enviando, setEnviando ] = useState(false);
    const buscador = useRef(null);

    const { guardarUrl, urlRecortada, editarUrl, search, setSearch, total, resumen, cargandoUrls } = useUrl();
    const { auth } = UseAuth();

    const abrirCrear = useCallback(()=>{
        setId(null);
        setFormData(VACIO);
        setAlerta({});
        setMostrarForm(true);
    },[]);

    const abrirEditar = (url)=>{
        setId(url._id);
        setFormData({
            urlDestino: url.urlDestino || '',
            customUrl: url.customUrl || '',
            descripcion: url.descripcion || ''
        });
        setAlerta({});
        setMostrarForm(true);
    };

    // La barra lateral abre el formulario con /dashboard?nuevo=1: se deriva de la URL
    const [ params, setParams ] = useSearchParams();
    const nuevoPorUrl = params.get('nuevo') === '1';
    const formAbierto = mostrarForm || nuevoPorUrl;

    // Al cerrar se limpia todo, para que el siguiente "Nuevo enlace" empiece vacío
    const cerrarForm = useCallback(()=>{
        setMostrarForm(false);
        setId(null);
        setFormData(VACIO);
        setAlerta({});
        if(nuevoPorUrl) setParams({}, { replace: true });
    },[nuevoPorUrl, setParams]);

    // Atajos: "/" busca y "N" crea un enlace (si no se está escribiendo)
    useEffect(()=>{
        const alPulsar = (e)=>{
            if(formAbierto || e.metaKey || e.ctrlKey || e.altKey) return;
            const t = e.target;
            if(t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
            if(e.key === '/'){
                e.preventDefault();
                buscador.current?.focus();
            } else if(e.key === 'n' || e.key === 'N'){
                e.preventDefault();
                abrirCrear();
            }
        };
        document.addEventListener('keydown', alPulsar);
        return ()=> document.removeEventListener('keydown', alPulsar);
    },[formAbierto, abrirCrear]);

    const handleEvent = (e)=>{
        const { name } = e.target;
        // El alias se convierte al formato válido mientras se escribe
        const value = name === 'customUrl' ? normalizarAlias(e.target.value) : e.target.value;
        setFormData(prev => ({ ...prev, [name]: value }));
        if(alerta.msg) setAlerta({});
    };

    const handleSubmit = async e =>{
        e.preventDefault();
        const { urlDestino, customUrl, descripcion } = formData;

        if(!urlDestino.trim()){
            setAlerta({ msg: 'Pega la URL de destino', error: true });
            return;
        }
        if(!checkUrl(urlDestino)){
            setAlerta({ msg: 'La URL debe empezar por http:// o https://', error: true });
            return;
        }

        const datos = { urlDestino: urlDestino.trim(), customUrl: aliasFinal(customUrl), descripcion: descripcion.trim() };

        setEnviando(true);
        try {
            if(id){
                await editarUrl(id, datos);
                toast({ icon: 'success', title: 'Enlace actualizado' });
            } else {
                await guardarUrl(datos);
                toast({ icon: 'success', title: 'Enlace creado' });
            }
            cerrarForm();
        } catch (error) {
            // Se conserva el formulario para corregirlo (p. ej. alias en uso)
            setAlerta({
                msg: error?.response?.data?.msg || (id ? 'No se pudo guardar el enlace' : 'No se pudo crear el enlace'),
                error: true
            });
        } finally {
            setEnviando(false);
        }
    };

    const buscando = search.trim() !== '';
    const sinEnlaces = !cargandoUrls && !buscando && urlRecortada.length === 0;

    return(
        <div className="animate-fade-up">
            <DashboardHeading nombre={ auth?.nombres } onNuevo={ abrirCrear } />

            { !sinEnlaces && (
                <>
                    <div className="mt-8"><StatCards resumen={ resumen } /></div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="flex-1">
                            <SearchBar ref={ buscador } value={ search } onChange={ e => setSearch(e.target.value) } onLimpiar={ ()=> setSearch('') } />
                        </div>
                        { !cargandoUrls && (
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 sm:w-40 sm:text-right">
                                { buscando
                                    ? `${total} ${total === 1 ? 'resultado' : 'resultados'}`
                                    : `${total} ${total === 1 ? 'enlace' : 'enlaces'}` }
                            </p>
                        )}
                    </div>
                </>
            )}

            <div className="mt-6 space-y-3">
                { cargandoUrls ? (
                    <><Esqueleto /><Esqueleto /><Esqueleto /></>
                ) : urlRecortada.length > 0 ? (
                    urlRecortada.map(url => (
                        <LinkCard key={ url._id } url={ url } onEditar={ abrirEditar } maxClics={ resumen?.maxClics } />
                    ))
                ) : buscando ? (
                    <div className="rounded-3xl border border-zinc-900/10 bg-white/50 px-6 py-16 text-center backdrop-blur dark:border-white/10 dark:bg-zinc-900/30">
                        <FiSearch className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-600" />
                        <h2 className="mt-4 font-semibold text-zinc-950 dark:text-white">Sin resultados para “{ search }”</h2>
                        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Prueba con otro alias.</p>
                        <button type="button" onClick={ ()=> setSearch('') } className="btn-secondary mt-6 rounded-xl">Limpiar búsqueda</button>
                    </div>
                ) : (
                    <EstadoVacio onCrear={ abrirCrear } />
                )}
            </div>

            <Pagination />

            { formAbierto && (
                <LinkModal
                    editando={ Boolean(id) }
                    formData={ formData }
                    onChange={ handleEvent }
                    onSubmit={ handleSubmit }
                    onClose={ cerrarForm }
                    alerta={ alerta }
                    enviando={ enviando }
                />
            )}
        </div>
    )
};

export default Dashboard;
