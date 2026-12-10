import { useCallback, useState } from 'react';
import { FiLink, FiPlus, FiSearch, FiX } from 'react-icons/fi';

import LinkCard from '../components/LinkCard';
import LinkModal from '../components/LinkModal';
import Pagination from "../components/pagination";
import useUrl from '../hooks/useUrl';
import UseAuth from '../hooks/UseAuth';
import checkUrl from '../helpers/checkUrl';
import { normalizarAlias, aliasFinal } from '../helpers/aliasUrl';
import { toast } from '../helpers/toast';

const VACIO = { urlDestino: '', customUrl: '', descripcion: '' };

const Esqueleto = ()=>(
    <div className="card flex animate-pulse gap-4 p-5">
        <div className="hidden h-10 w-10 rounded-xl bg-slate-200 dark:bg-zinc-800 sm:block" />
        <div className="flex-1 space-y-3">
            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="h-5 w-24 rounded-full bg-slate-200 dark:bg-zinc-800" />
        </div>
    </div>
);

const Dashboard = ()=>{
    const [ mostrarForm, setMostrarForm ] = useState(false);
    const [ formData, setFormData ] = useState(VACIO);
    const [ id, setId ] = useState(null);
    const [ alerta, setAlerta ] = useState({});
    const [ enviando, setEnviando ] = useState(false);

    const { guardarUrl, urlRecortada, editarUrl, search, setSearch, total, cargandoUrls } = useUrl();
    const { auth } = UseAuth();

    const abrirCrear = ()=>{
        setId(null);
        setFormData(VACIO);
        setAlerta({});
        setMostrarForm(true);
    };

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

    const cerrarForm = useCallback(()=> setMostrarForm(false), []);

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
            setMostrarForm(false);
            setFormData(VACIO);
            setId(null);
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

    return(
        <div>
            {/* Encabezado */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">Hola, { auth?.nombres || 'de nuevo' } 👋</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Tus enlaces</h1>
                    { !cargandoUrls && (
                        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                            { total } { total === 1 ? 'enlace' : 'enlaces' }{ buscando ? ' encontrados' : ' en total' }
                        </p>
                    )}
                </div>
                <button type="button" onClick={ abrirCrear } className="btn-primary">
                    <FiPlus className="h-4 w-4" /> Nuevo enlace
                </button>
            </div>

            {/* Búsqueda */}
            <div className="relative mt-8">
                <label htmlFor="buscar" className="sr-only">Buscar por alias</label>
                <FiSearch aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                    id="buscar"
                    type="search"
                    value={ search }
                    onChange={ e => setSearch(e.target.value) }
                    placeholder="Buscar por alias…"
                    className="field-input pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
                />
                { buscando && (
                    <button type="button" onClick={ ()=> setSearch('') } className="btn-icon absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2" aria-label="Limpiar búsqueda">
                        <FiX className="h-4 w-4" />
                    </button>
                )}
            </div>

            {/* Lista */}
            <div className="mt-6 space-y-3">
                { cargandoUrls ? (
                    <>
                        <Esqueleto />
                        <Esqueleto />
                        <Esqueleto />
                    </>
                ) : urlRecortada.length > 0 ? (
                    urlRecortada.map(url => (
                        <LinkCard key={ url._id } url={ url } onEditar={ abrirEditar } />
                    ))
                ) : buscando ? (
                    <div className="card px-6 py-16 text-center">
                        <FiSearch className="mx-auto h-8 w-8 text-slate-300 dark:text-zinc-600" />
                        <h2 className="mt-4 font-semibold">Sin resultados para “{ search }”</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Prueba con otro alias.</p>
                        <button type="button" onClick={ ()=> setSearch('') } className="btn-secondary mt-6">Limpiar búsqueda</button>
                    </div>
                ) : (
                    <div className="card border-dashed px-6 py-16 text-center">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/20">
                            <FiLink className="h-6 w-6" />
                        </span>
                        <h2 className="mt-5 text-lg font-semibold">Todavía no tienes enlaces</h2>
                        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-zinc-400">
                            Crea tu primer enlace corto. Puedes ponerle un alias y ver cuántas veces se abre.
                        </p>
                        <button type="button" onClick={ abrirCrear } className="btn-primary mt-6">
                            <FiPlus className="h-4 w-4" /> Crear mi primer enlace
                        </button>
                    </div>
                )}
            </div>

            <Pagination />

            { mostrarForm && (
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
