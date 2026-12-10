import { useState } from 'react';
import { FiBarChart2, FiCalendar, FiCheck, FiCopy, FiEdit2, FiExternalLink, FiTrash2 } from 'react-icons/fi';
import useUrl from '../hooks/useUrl';
import { confirmDelete, toast } from '../helpers/toast';

const dominio = (url)=>{
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
};

const LinkCard = ({ url, onEditar })=>{
    const { urlDestino, shortUrlId, customUrl, descripcion, clicks = 0, createdAt } = url;
    const { eliminarUrl } = useUrl();
    const [ copiado, setCopiado ] = useState(false);

    const redirectUrl = `${import.meta.env.VITE_BACKEND_URL}/${customUrl || shortUrlId}`;
    const fecha = createdAt
        ? new Date(createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
        : null;

    const handleCopy = async ()=>{
        try {
            await navigator.clipboard.writeText(redirectUrl);
            setCopiado(true);
            toast({ icon: 'success', title: 'Enlace copiado' });
            setTimeout(()=> setCopiado(false), 2000);
        } catch {
            toast({ icon: 'error', title: 'No se pudo copiar el enlace' });
        }
    };

    const handleDelete = async ()=>{
        const { isConfirmed } = await confirmDelete({
            title: '¿Eliminar este enlace?',
            text: `/${customUrl || shortUrlId} dejará de funcionar. Esta acción no se puede deshacer.`,
            icon: 'warning'
        });
        if(!isConfirmed) return;
        try {
            await eliminarUrl(url._id);
            toast({ icon: 'success', title: 'Enlace eliminado' });
        } catch (error) {
            toast({ icon: 'error', title: error?.response?.data?.msg || 'No se pudo eliminar. Inténtalo de nuevo.' });
        }
    };

    return(
        <article className="card group flex flex-col gap-4 p-5 transition hover:border-slate-300 dark:hover:border-zinc-700 sm:flex-row sm:items-start">
            <span aria-hidden="true" className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold uppercase text-primary dark:bg-primary-light/10 dark:text-primary-light sm:flex">
                { dominio(urlDestino).charAt(0) || '?' }
            </span>

            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" className="link truncate text-base">
                        /{ customUrl || shortUrlId }
                    </a>
                    <button type="button" onClick={ handleCopy } className="btn-icon h-7 w-7 shrink-0" aria-label="Copiar enlace corto" title="Copiar">
                        { copiado ? <FiCheck className="h-3.5 w-3.5 text-emerald-500" /> : <FiCopy className="h-3.5 w-3.5" /> }
                    </button>
                </div>
                <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-zinc-400" title={ urlDestino }>
                    → { urlDestino }
                </p>
                { descripcion && (
                    <p className="mt-3 line-clamp-2 break-words text-sm text-slate-700 dark:text-zinc-300">{ descripcion }</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-zinc-800 dark:text-zinc-200">
                        <FiBarChart2 className="h-3.5 w-3.5" />
                        { clicks } { clicks === 1 ? 'clic' : 'clics' }
                    </span>
                    { fecha && (
                        <span className="inline-flex items-center gap-1.5">
                            <FiCalendar className="h-3.5 w-3.5" /> { fecha }
                        </span>
                    )}
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 border-t border-slate-100 pt-3 dark:border-zinc-800 sm:border-0 sm:pt-0">
                <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" className="btn-icon" aria-label="Abrir enlace" title="Abrir">
                    <FiExternalLink className="h-4 w-4" />
                </a>
                <button type="button" onClick={ ()=> onEditar(url) } className="btn-icon" aria-label="Editar enlace" title="Editar">
                    <FiEdit2 className="h-4 w-4" />
                </button>
                <button type="button" onClick={ handleDelete } className="btn-icon hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400" aria-label="Eliminar enlace" title="Eliminar">
                    <FiTrash2 className="h-4 w-4" />
                </button>
            </div>
        </article>
    )
};

export default LinkCard;
