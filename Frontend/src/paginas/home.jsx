import { useState } from "react";
import { Link } from "react-router-dom";
import {
    FiArrowRight, FiBarChart2, FiCheck, FiClipboard, FiClock, FiEdit3,
    FiExternalLink, FiGithub, FiLink2, FiSearch, FiShield, FiTag, FiX,
} from "react-icons/fi";
import Alerta from "../helpers/Alerta";
import clienteAxios from "../config/axios";
import checkUrl from "../helpers/checkUrl";
import Spinner from "../components/ui/Spinner";
import { toast } from "../helpers/toast";
import { REPO_URL } from "../config/enlaces";

const PASOS = [
    { titulo: 'Pega tu enlace', texto: 'Copia la dirección larga que quieres compartir y pégala en el campo.' },
    { titulo: 'Acórtalo', texto: 'Obtienes al instante un enlace corto. Con cuenta, además eliges el alias.' },
    { titulo: 'Compártelo', texto: 'Úsalo en redes, mensajes o tu CV. Cada visita suma un clic en tu panel.' },
];

const FUNCIONES = [
    { Icono: FiTag, titulo: 'Alias personalizado', texto: 'Cambia el código aleatorio por algo legible, como /mi-portafolio.' },
    { Icono: FiBarChart2, titulo: 'Contador de clics', texto: 'Mira cuántas veces se ha abierto cada enlace desde tu panel.' },
    { Icono: FiEdit3, titulo: 'Edita cuando quieras', texto: 'Cambia el destino, el alias o la descripción sin crear un enlace nuevo.' },
    { Icono: FiSearch, titulo: 'Búsqueda rápida', texto: 'Encuentra cualquier enlace por su alias en segundos.' },
    { Icono: FiShield, titulo: 'Solo enlaces seguros', texto: 'Solo se aceptan direcciones http y https, y hay límites contra el abuso.' },
    { Icono: FiGithub, titulo: 'Código abierto', texto: 'Todo el código está publicado en GitHub para revisarlo o colaborar.' },
];

const COMPARATIVA = [
    { texto: 'Acortar enlaces', libre: true, cuenta: true },
    { texto: 'Duración del enlace', libre: '24 horas', cuenta: 'Sin caducidad' },
    { texto: 'Alias personalizado', libre: false, cuenta: true },
    { texto: 'Contador de clics', libre: false, cuenta: true },
    { texto: 'Editar y eliminar', libre: false, cuenta: true },
];

const Valor = ({ v })=>{
    if(v === true) return <FiCheck aria-label="Sí" className="mx-auto h-5 w-5 text-emerald-500" />;
    if(v === false) return <FiX aria-label="No" className="mx-auto h-5 w-5 text-slate-300 dark:text-zinc-600" />;
    return <span className="text-sm font-medium">{ v }</span>;
};

const Home = ()=>{
    const [ urlDestino, setUrlDestino ] = useState('');
    const [ shortUrl, setShortUrl ] = useState('');
    const [ alerta, setAlerta ] = useState({});
    const [ loading, setLoading ] = useState(false);
    const [ copiado, setCopiado ] = useState(false);

    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
    const redirectUrl = `${BACKEND_URL}/${shortUrl}`;

    const handleSubmit = async e=>{
        e.preventDefault();

        if(!urlDestino.trim()){
            setAlerta({ msg: 'Pega un enlace para acortarlo', error: true });
            return;
        }
        if(!checkUrl(urlDestino)){
            setAlerta({ msg: 'El enlace debe empezar por http:// o https://', error: true });
            return;
        }

        setAlerta({});
        setLoading(true);
        try {
            const { data } = await clienteAxios.post('/public/shorten', { urlDestino: urlDestino.trim() });
            setShortUrl(data.shortUrl);
            setCopiado(false);
        } catch (error) {
            setAlerta({
                msg: error.response?.data?.msg || 'No se pudo acortar el enlace. Inténtalo de nuevo.',
                error: true
            });
        } finally {
            setLoading(false);
        }
    };

    const copyLink = async ()=>{
        try {
            await navigator.clipboard.writeText(redirectUrl);
            setCopiado(true);
            toast({ icon: 'success', title: 'Enlace copiado' });
            setTimeout(()=> setCopiado(false), 2500);
        } catch {
            toast({ icon: 'error', title: 'No se pudo copiar el enlace' });
        }
    };

    const changeEvent = (e)=>{
        setUrlDestino(e.target.value);
        if(alerta.msg) setAlerta({});
    };

    return(
        <>
            {/* Hero */}
            <section className="relative overflow-hidden">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                    <div className="absolute left-1/2 top-[-10rem] h-[32rem] w-[56rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-primary/25 via-indigo-400/20 to-secondary/25 blur-3xl dark:from-primary/30 dark:to-secondary/20" />
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(100,116,139,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.08)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
                </div>

                <div className="container-app pb-20 pt-16 text-center sm:pt-24 lg:pb-28">
                    <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Gratis · Sin registro · Código abierto
                    </p>
                    <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                        Enlaces cortos,{" "}
                        <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">claros y bajo tu control</span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-zinc-400">
                        Pega un enlace largo y compártelo en segundos. Crea una cuenta para guardarlo, ponerle un alias y ver cuántas personas lo abren.
                    </p>

                    {/* Acortador */}
                    <div className="mx-auto mt-10 max-w-2xl text-left">
                        <form onSubmit={ handleSubmit } noValidate className="card flex flex-col gap-2 p-2 shadow-lg shadow-slate-200/60 dark:shadow-black/40 sm:flex-row">
                            <label htmlFor="url-publica" className="sr-only">Enlace a acortar</label>
                            <div className="relative flex-1">
                                <FiLink2 aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                <input
                                    id="url-publica"
                                    type="url"
                                    inputMode="url"
                                    value={ urlDestino }
                                    onChange={ changeEvent }
                                    placeholder="https://ejemplo.com/un-enlace-muy-largo"
                                    className="h-12 w-full rounded-xl bg-transparent pl-12 pr-4 text-base outline-none placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                                />
                            </div>
                            <button type="submit" disabled={ loading } className="btn-primary h-12 px-6 text-base">
                                { loading ? <><Spinner /> Acortando…</> : <>Acortar <FiArrowRight /></> }
                            </button>
                        </form>

                        <div className="mt-3 space-y-3">
                            <Alerta alerta={ alerta } />

                            { shortUrl && !loading && (
                                <div className="card flex animate-fade-up flex-col gap-3 p-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">Tu enlace corto</p>
                                        <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" className="link block truncate text-lg">
                                            { redirectUrl.replace(/^https?:\/\//, '') }
                                        </a>
                                    </div>
                                    <div className="flex gap-2">
                                        <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" className="btn-secondary" aria-label="Abrir enlace">
                                            <FiExternalLink />
                                        </a>
                                        <button type="button" onClick={ copyLink } className={ copiado ? 'btn bg-emerald-600 text-white' : 'btn-primary' }>
                                            { copiado ? <><FiCheck /> Copiado</> : <><FiClipboard /> Copiar</> }
                                        </button>
                                    </div>
                                </div>
                            )}

                            <p className="text-center text-sm text-slate-500 dark:text-zinc-400">
                                <FiClock aria-hidden="true" className="mr-1.5 inline h-3.5 w-3.5 -translate-y-px" />
                                Los enlaces sin cuenta caducan a las 24 h.{" "}
                                <Link to="/registrar" className="link">Crea una cuenta</Link> para conservarlos.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Cómo funciona */}
            <section id="como-funciona" className="scroll-mt-20 border-y border-slate-200 bg-white py-20 dark:border-zinc-800 dark:bg-zinc-900/40">
                <div className="container-app">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="eyebrow">Cómo funciona</p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Tres pasos y listo</h2>
                    </div>
                    <ol className="mt-12 grid gap-6 md:grid-cols-3">
                        { PASOS.map((paso, i)=>(
                            <li key={ paso.titulo } className="relative rounded-2xl border border-slate-200 p-6 dark:border-zinc-800">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-lg font-bold text-primary dark:bg-primary-light/10 dark:text-primary-light">
                                    { i + 1 }
                                </span>
                                <h3 className="mt-4 text-lg font-semibold">{ paso.titulo }</h3>
                                <p className="mt-2 text-slate-600 dark:text-zinc-400">{ paso.texto }</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* Funciones */}
            <section id="funciones" className="scroll-mt-20 py-20">
                <div className="container-app">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="eyebrow">Funciones</p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Todo lo que necesitas para tus enlaces</h2>
                        <p className="mt-4 text-slate-600 dark:text-zinc-400">Sin anuncios ni pasos de más. Solo las herramientas útiles.</p>
                    </div>
                    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        { FUNCIONES.map(({ Icono, titulo, texto })=>(
                            <div key={ titulo } className="card p-6 transition hover:-translate-y-0.5 hover:shadow-md">
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
                                    <Icono className="h-5 w-5" />
                                </span>
                                <h3 className="mt-4 font-semibold">{ titulo }</h3>
                                <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">{ texto }</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Sin cuenta vs con cuenta */}
            <section id="planes" className="scroll-mt-20 pb-20">
                <div className="container-app">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="eyebrow">Sin cuenta vs. con cuenta</p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Las dos opciones son gratis</h2>
                    </div>
                    <div className="card mx-auto mt-12 max-w-3xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-zinc-800">
                                    <th scope="col" className="p-4 text-sm font-medium text-slate-500 dark:text-zinc-400 sm:px-6"><span className="sr-only">Característica</span></th>
                                    <th scope="col" className="p-4 text-center font-semibold">Sin cuenta</th>
                                    <th scope="col" className="bg-primary/5 p-4 text-center font-semibold text-primary dark:bg-primary-light/10 dark:text-primary-light">Con cuenta</th>
                                </tr>
                            </thead>
                            <tbody>
                                { COMPARATIVA.map(fila => (
                                    <tr key={ fila.texto } className="border-b border-slate-100 last:border-0 dark:border-zinc-800/70">
                                        <th scope="row" className="p-4 text-sm font-medium sm:px-6">{ fila.texto }</th>
                                        <td className="p-4 text-center"><Valor v={ fila.libre } /></td>
                                        <td className="bg-primary/5 p-4 text-center dark:bg-primary-light/10"><Valor v={ fila.cuenta } /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Llamada final */}
            <section className="pb-24">
                <div className="container-app">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-indigo-600 to-secondary px-6 py-14 text-center text-white sm:px-12">
                        <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
                        <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">Empieza a ordenar tus enlaces hoy</h2>
                        <p className="relative mx-auto mt-4 max-w-xl text-white/80">
                            Crea tu cuenta gratis y gestiona todos tus enlaces desde un solo panel.
                        </p>
                        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                            <Link to="/registrar" className="btn bg-white px-6 py-3 text-base text-primary hover:bg-slate-100">
                                Crear cuenta gratis <FiArrowRight />
                            </Link>
                            <a href={ REPO_URL } target="_blank" rel="noreferrer" className="btn border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10">
                                <FiGithub /> Ver en GitHub
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
};

export default Home;
