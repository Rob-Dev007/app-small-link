import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiBarChart2, FiCheck, FiCopy, FiEdit2, FiExternalLink, FiGrid, FiTrash2 } from 'react-icons/fi';
import QrModal from './qr/QrModal';
import useUrl from '../hooks/useUrl';
import { confirmDelete, toast } from '../helpers/toast';
import { codigoDe, enlaceCortoDe } from '../helpers/enlaceCorto';

const dominio = (url)=>{
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
};

const accion = "flex h-8 w-8 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-zinc-900/5 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white";

// Tarjeta de un enlace. maxClics: el enlace más visitado, para la barra relativa.
// demo: versión decorativa (sin acciones) para la vista previa de la home.
const LinkCard = ({ url, onEditar, maxClics = 0, demo = false })=>{
    const { urlDestino, descripcion, clicks = 0, createdAt } = url;
    const { eliminarUrl } = useUrl();
    const [ copiado, setCopiado ] = useState(false);
    const [ verQr, setVerQr ] = useState(false);
    const cerrarQr = useCallback(()=> setVerQr(false), []);

    const codigo = codigoDe(url);
    const redirectUrl = enlaceCortoDe(url);
    const fecha = createdAt
        ? new Date(createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
        : null;
    const porcentaje = maxClics > 0 ? Math.max(4, Math.round((clicks / maxClics) * 100)) : 0;
    const tab = demo ? -1 : undefined;
    const rutaEstadisticas = `/dashboard/estadisticas?enlace=${url._id}`;

    const handleCopy = async ()=>{
        if(demo) return;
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
            text: `/${codigo} dejará de funcionar. Esta acción no se puede deshacer.`,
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
        <article
            aria-hidden={ demo || undefined }
            className="group relative rounded-2xl border border-zinc-900/10 bg-white/80 p-4 backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-zinc-900/15 hover:shadow-[0_16px_40px_-16px_rgba(24,24,27,0.2)] dark:border-white/10 dark:bg-zinc-900/60 dark:hover:border-white/20 dark:hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.9)] sm:p-5 sm:pr-16"
        >
            <div className="flex items-start gap-4">
                <span aria-hidden="true" className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-cyan-400/15 text-sm font-semibold uppercase text-primary ring-1 ring-inset ring-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/20 sm:flex">
                    { dominio(urlDestino).charAt(0) || '?' }
                </span>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                        <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" tabIndex={ tab }
                            className="truncate text-[15px] font-semibold text-zinc-950 transition hover:text-primary dark:text-white dark:hover:text-indigo-300">
                            /{ codigo }
                        </a>
                        <button type="button" onClick={ handleCopy } tabIndex={ tab } className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white" aria-label="Copiar enlace corto" title="Copiar">
                            { copiado ? <FiCheck className="h-3.5 w-3.5 text-emerald-500" /> : <FiCopy className="h-3.5 w-3.5" /> }
                        </button>
                        <button type="button" onClick={ ()=> !demo && setVerQr(true) } tabIndex={ tab } className="-ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white" aria-label="Ver código QR" title="Código QR">
                            <FiGrid className="h-3.5 w-3.5" />
                        </button>
                    </div>
                    <p className="mt-0.5 truncate text-sm text-zinc-500 dark:text-zinc-400" title={ urlDestino }>→ { urlDestino }</p>
                    { descripcion && (
                        <p className="mt-2.5 line-clamp-2 break-words text-sm text-zinc-700 dark:text-zinc-300">{ descripcion }</p>
                    )}
                    { fecha && <p className="mt-2.5 text-xs text-zinc-400 dark:text-zinc-500">Creado el { fecha }</p> }
                </div>

                {/* Clics con barra relativa al más visitado; lleva a las estadísticas.
                    En pantallas táctiles (sin hover) la pista "Estadísticas" se ve siempre. */}
                <Link to={ demo ? '#' : rutaEstadisticas } tabIndex={ tab } title="Ver estadísticas" aria-label={ `Ver estadísticas de /${codigo}: ${clicks} ${clicks === 1 ? 'clic' : 'clics'}` }
                    className="group/clics hidden w-32 shrink-0 rounded-xl text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:block">
                    <p className="text-2xl font-semibold tabular-nums tracking-tight text-zinc-950 dark:text-white">{ clicks }</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{ clicks === 1 ? 'clic' : 'clics' }</p>
                    <div className="ml-auto mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-900/5 dark:bg-white/10">
                        <div className="ml-auto h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-700" style={{ width: `${porcentaje}%` }} />
                    </div>
                    <p className="mt-1.5 flex items-center justify-end gap-1 text-[11px] font-medium text-primary opacity-0 transition group-hover/clics:opacity-100 group-focus-visible/clics:opacity-100 [@media(hover:none)]:opacity-100 dark:text-indigo-300">
                        Estadísticas <FiArrowRight className="h-3 w-3" />
                    </p>
                </Link>

                {/* Acciones: con ratón aparecen al pasar por encima; en tablets táctiles se ven siempre */}
                <div className="absolute right-3 top-1/2 hidden -translate-y-1/2 flex-col gap-0.5 transition sm:flex [@media(hover:hover)]:sm:opacity-0 [@media(hover:hover)]:sm:group-hover:opacity-100 [@media(hover:hover)]:sm:group-focus-within:opacity-100">
                    <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" tabIndex={ tab } className={ accion } aria-label="Abrir enlace" title="Abrir"><FiExternalLink className="h-4 w-4" /></a>
                    <button type="button" onClick={ ()=> !demo && onEditar(url) } tabIndex={ tab } className={ accion } aria-label="Editar enlace" title="Editar"><FiEdit2 className="h-4 w-4" /></button>
                    <button type="button" onClick={ ()=> !demo && handleDelete() } tabIndex={ tab } className={`${accion} hover:!bg-red-500/10 hover:!text-red-600 dark:hover:!text-red-400`} aria-label="Eliminar enlace" title="Eliminar"><FiTrash2 className="h-4 w-4" /></button>
                </div>
            </div>

            {/* Móvil: clics y acciones abajo */}
            <div className="mt-4 flex items-center gap-3 border-t border-zinc-900/5 pt-3 dark:border-white/10 sm:hidden">
                <span className="text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">{ clicks }</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{ clicks === 1 ? 'clic' : 'clics' }</span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-900/5 dark:bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary" style={{ width: `${porcentaje}%` }} />
                </div>
                <div className="flex">
                    <Link to={ demo ? '#' : rutaEstadisticas } tabIndex={ tab } className={ accion } aria-label="Ver estadísticas"><FiBarChart2 className="h-4 w-4" /></Link>
                    <a href={ redirectUrl } target="_blank" rel="noopener noreferrer" tabIndex={ tab } className={ accion } aria-label="Abrir enlace"><FiExternalLink className="h-4 w-4" /></a>
                    <button type="button" onClick={ ()=> !demo && onEditar(url) } tabIndex={ tab } className={ accion } aria-label="Editar enlace"><FiEdit2 className="h-4 w-4" /></button>
                    <button type="button" onClick={ ()=> !demo && handleDelete() } tabIndex={ tab } className={`${accion} hover:!text-red-600`} aria-label="Eliminar enlace"><FiTrash2 className="h-4 w-4" /></button>
                </div>
            </div>
            { verQr && <QrModal url={ url } onClose={ cerrarQr } /> }
        </article>
    )
};

export default LinkCard;
