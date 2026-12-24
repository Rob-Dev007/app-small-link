import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck, FiCopy, FiExternalLink, FiEyeOff, FiGithub, FiLink2, FiSlash } from "react-icons/fi";
import clienteAxios from "../../config/axios";
import checkUrl from "../../helpers/checkUrl";
import { toast } from "../../helpers/toast";
import Alerta from "../../helpers/Alerta";
import Spinner from "../ui/Spinner";
import ProductPreview from "./ProductPreview";
import { enlaceCortoDe } from "../../helpers/enlaceCorto";

const CONFIANZA = [
    { Icono: FiSlash, texto: "Sin anuncios" },
    { Icono: FiEyeOff, texto: "Visitas sin guardar tu IP" },
    { Icono: FiGithub, texto: "Código abierto" },
];

const Fondo = ()=>(
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-5%,rgba(79,70,229,0.16),transparent_70%)] dark:bg-[radial-gradient(ellipse_80%_55%_at_50%_-5%,rgba(99,102,241,0.32),transparent_70%)]" />
        <div className="absolute -top-24 left-[8%] h-[30rem] w-[30rem] rounded-full bg-indigo-400/30 blur-[110px] motion-safe:animate-aurora dark:bg-indigo-600/30" />
        <div className="absolute right-[6%] top-10 h-[26rem] w-[26rem] rounded-full bg-cyan-300/30 blur-[110px] motion-safe:animate-aurora-slow dark:bg-cyan-500/15" />
        <div className="absolute left-1/2 top-48 h-[20rem] w-[34rem] -translate-x-1/2 rounded-full bg-fuchsia-300/20 blur-[120px] dark:bg-fuchsia-600/10" />
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black_30%,transparent_75%)]" />
        <div className="absolute inset-0 bg-grain opacity-[0.04] dark:opacity-[0.07]" />
    </div>
);

const Hero = ()=>{
    const [ urlDestino, setUrlDestino ] = useState('');
    const [ shortUrl, setShortUrl ] = useState('');
    const [ alerta, setAlerta ] = useState({});
    const [ loading, setLoading ] = useState(false);
    const [ copiado, setCopiado ] = useState(false);

    const redirectUrl = enlaceCortoDe(shortUrl);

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

    const copiar = async ()=>{
        try {
            await navigator.clipboard.writeText(redirectUrl);
            setCopiado(true);
            toast({ icon: 'success', title: 'Enlace copiado' });
            setTimeout(()=> setCopiado(false), 2500);
        } catch {
            toast({ icon: 'error', title: 'No se pudo copiar el enlace' });
        }
    };

    return(
        <section className="relative isolate -mt-16 overflow-hidden pt-16">
            <Fondo />

            <div className="container-app pb-10 pt-16 text-center sm:pt-24">
                <a
                    href="#funciones"
                    className="group inline-flex animate-fade-up items-center gap-2 rounded-full border border-zinc-900/10 bg-white/60 py-1 pl-1 pr-3 text-xs font-medium text-zinc-700 shadow-sm backdrop-blur-md transition hover:border-zinc-900/20 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:border-white/20"
                >
                    <span className="rounded-full bg-zinc-950 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-white dark:text-zinc-950">Nuevo</span>
                    El alias se escribe solo en el formato correcto
                    <FiArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                </a>

                <h1 className="mx-auto mt-8 max-w-4xl animate-fade-up text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.045em] text-zinc-950 [animation-delay:80ms] dark:text-white sm:text-7xl lg:text-[5.5rem]">
                    Enlaces cortos que la gente{" "}
                    <span className="text-gradient pr-2 font-display font-normal italic tracking-[-0.01em]">recuerda</span>
                </h1>

                <p className="mx-auto mt-7 max-w-2xl animate-fade-up text-pretty text-lg text-zinc-600 [animation-delay:160ms] dark:text-zinc-400 sm:text-xl">
                    Convierte cualquier dirección larga en un enlace limpio, ponle tu propio alias y descubre cuántas veces se abre.
                </p>

                {/* Barra del acortador */}
                <div className="relative mx-auto mt-11 max-w-2xl animate-fade-up text-left [animation-delay:240ms]">
                    <div aria-hidden="true" className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-r from-indigo-500/25 via-fuchsia-500/15 to-cyan-400/25 blur-2xl" />
                    <form
                        onSubmit={ handleSubmit }
                        noValidate
                        className="relative rounded-[1.4rem] bg-gradient-to-r from-indigo-500/50 via-fuchsia-400/40 to-cyan-400/50 bg-[length:200%_100%] p-px shadow-2xl shadow-indigo-500/10 motion-safe:animate-shine"
                    >
                        <div className="flex flex-col gap-2 rounded-[calc(1.4rem-1px)] bg-white/90 p-2 backdrop-blur-xl dark:bg-zinc-950/90 sm:flex-row">
                            <label htmlFor="url-publica" className="sr-only">Enlace a acortar</label>
                            <div className="relative flex-1">
                                <FiLink2 aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
                                <input
                                    id="url-publica"
                                    type="url"
                                    inputMode="url"
                                    value={ urlDestino }
                                    onChange={ e => { setUrlDestino(e.target.value); if(alerta.msg) setAlerta({}); } }
                                    placeholder="Pega aquí tu enlace largo…"
                                    className="h-14 w-full rounded-2xl bg-transparent pl-12 pr-4 text-base text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={ loading }
                                className="btn h-14 rounded-2xl bg-zinc-950 px-7 text-base text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                            >
                                { loading ? <><Spinner /> Acortando…</> : <>Acortar <FiArrowRight /></> }
                            </button>
                        </div>
                    </form>

                    <div className="relative mt-4 space-y-3">
                        <Alerta alerta={ alerta } />

                        { shortUrl && !loading && (
                            <div className="flex animate-fade-up flex-col gap-3 rounded-2xl border border-zinc-900/10 bg-white/80 p-4 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80 sm:flex-row sm:items-center">
                                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 sm:flex">
                                    <FiCheck className="h-5 w-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">¡Listo! Tu enlace corto · caduca en 24 h</p>
                                    <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" className="block truncate text-lg font-semibold text-zinc-950 hover:text-primary dark:text-white dark:hover:text-primary-light">
                                        { redirectUrl.replace(/^https?:\/\//, '') }
                                    </a>
                                </div>
                                <div className="flex gap-2">
                                    <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" className="btn-secondary" aria-label="Abrir enlace">
                                        <FiExternalLink />
                                    </a>
                                    <button type="button" onClick={ copiar } className={ copiado ? 'btn bg-emerald-600 text-white' : 'btn-primary' }>
                                        { copiado ? <><FiCheck /> Copiado</> : <><FiCopy /> Copiar</> }
                                    </button>
                                </div>
                            </div>
                        )}

                        { shortUrl && !loading && (
                            <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
                                ¿Quieres conservarlo y ponerle un alias? <Link to="/registrar" className="link">Crea tu cuenta gratis</Link>
                            </p>
                        )}
                    </div>
                </div>

                <ul className="mt-8 flex animate-fade-up flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-zinc-500 [animation-delay:320ms] dark:text-zinc-400">
                    { CONFIANZA.map(({ Icono, texto })=>(
                        <li key={ texto } className="inline-flex items-center gap-2">
                            <Icono aria-hidden="true" className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" /> { texto }
                        </li>
                    ))}
                </ul>
            </div>

            <ProductPreview />
        </section>
    );
};

export default Hero;
