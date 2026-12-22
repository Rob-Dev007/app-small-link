import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FiCheck, FiCopy, FiDownload, FiX } from "react-icons/fi";
import CodigoQr from "./CodigoQr";
import { descargar, nombreArchivo, pngQr, svgQr } from "../../helpers/qr";
import { toast } from "../../helpers/toast";

export const enlaceCortoDe = (url)=> `${import.meta.env.VITE_BACKEND_URL}/${url.customUrl || url.shortUrlId}`;

export const descargarQr = async (url, formato)=>{
    const codigo = url.customUrl || url.shortUrlId;
    const enlace = enlaceCortoDe(url);
    try {
        const blob = formato === 'svg'
            ? new Blob([ svgQr(enlace) ], { type: 'image/svg+xml' })
            : await pngQr(enlace);
        descargar(blob, nombreArchivo(codigo, formato));
        toast({ icon: 'success', title: `QR descargado en ${formato.toUpperCase()}` });
    } catch {
        toast({ icon: 'error', title: 'No se pudo descargar el QR' });
    }
};

// Vista grande del QR de un enlace con descarga en PNG y SVG
const QrModal = ({ url, onClose })=>{
    const [ copiado, setCopiado ] = useState(false);
    const codigo = url.customUrl || url.shortUrlId;
    const enlace = enlaceCortoDe(url);

    useEffect(()=>{
        const alPulsar = (e)=>{ if(e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', alPulsar);
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return ()=>{
            document.removeEventListener('keydown', alPulsar);
            document.body.style.overflow = anterior;
        };
    },[onClose]);

    const copiar = async ()=>{
        try {
            await navigator.clipboard.writeText(enlace);
            setCopiado(true);
            setTimeout(()=> setCopiado(false), 2000);
        } catch {
            toast({ icon: 'error', title: 'No se pudo copiar el enlace' });
        }
    };

    // Portal: la página usa transform (animación) y eso confinaría "fixed"
    return createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-qr">
            <div className="absolute inset-0 animate-[fade-up_0.3s_ease-out_both] bg-zinc-950/40 backdrop-blur-md dark:bg-black/60" onClick={ onClose } aria-hidden="true" />

            <div className="relative max-h-[92vh] w-full animate-fade-up overflow-y-auto rounded-t-3xl border border-zinc-900/10 bg-white shadow-[0_40px_120px_-20px_rgba(24,24,27,0.45)] dark:border-white/10 dark:bg-zinc-900 sm:max-w-md sm:rounded-3xl">
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl" />

                <div className="relative flex items-start justify-between gap-4 px-6 pt-6 sm:px-7">
                    <div className="min-w-0">
                        <h2 id="titulo-qr" className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                            Código <span className="text-gradient font-display font-normal italic">QR</span>
                        </h2>
                        <p className="mt-1 truncate text-sm text-zinc-500 dark:text-zinc-400">Escanéalo para abrir /{ codigo }</p>
                    </div>
                    <button type="button" onClick={ onClose } className="btn-icon -mr-2 h-9 w-9 shrink-0" aria-label="Cerrar">
                        <FiX className="h-5 w-5" />
                    </button>
                </div>

                <div className="relative px-6 pb-6 pt-6 sm:px-7 sm:pb-7">
                    {/* Marco con borde degradado */}
                    <div className="mx-auto w-full max-w-[280px] rounded-[28px] bg-gradient-to-br from-indigo-500/40 via-zinc-900/5 to-cyan-400/40 p-px shadow-[0_24px_60px_-24px_rgba(79,70,229,0.55)] dark:via-white/10">
                        <div className="rounded-[27px] bg-white p-4">
                            <CodigoQr valor={ enlace } titulo={ `Código QR de /${codigo}` } className="rounded-lg" />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={ copiar }
                        className="mx-auto mt-5 flex max-w-full items-center gap-2 rounded-full border border-zinc-900/10 bg-zinc-50 px-3.5 py-1.5 text-sm text-zinc-700 transition hover:border-zinc-900/20 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:border-white/20"
                        title="Copiar enlace"
                    >
                        <span className="truncate">{ enlace.replace(/^https?:\/\//, '') }</span>
                        { copiado ? <FiCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" /> : <FiCopy className="h-3.5 w-3.5 shrink-0 text-zinc-400" /> }
                    </button>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <button type="button" onClick={ ()=> descargarQr(url, 'png') } className="btn-premium h-12 rounded-xl">
                            <FiDownload className="h-4 w-4" /> PNG
                        </button>
                        <button type="button" onClick={ ()=> descargarQr(url, 'svg') } className="btn h-12 rounded-xl border border-zinc-900/10 bg-white text-zinc-900 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10">
                            <FiDownload className="h-4 w-4" /> SVG
                        </button>
                    </div>
                    <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
                        PNG para compartir · SVG para imprimir a cualquier tamaño
                    </p>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default QrModal;
