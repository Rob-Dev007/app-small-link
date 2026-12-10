import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import useUrl from "../hooks/useUrl";

const boton = "btn h-10 rounded-xl border border-zinc-900/10 bg-white/70 px-4 text-zinc-700 backdrop-blur hover:bg-white dark:border-white/10 dark:bg-zinc-900/50 dark:text-zinc-200 dark:hover:bg-zinc-900";

const Pagination = ()=>{
    const { page, setPage, totalPages } = useUrl();
    if(totalPages <= 1) return null;

    return(
        <nav aria-label="Paginación" className="mt-10 flex items-center justify-between gap-4">
            <button type="button" className={ boton } disabled={ page <= 1 } onClick={ ()=> setPage(page - 1) }>
                <FiArrowLeft /> <span className="hidden sm:inline">Anterior</span>
            </button>
            <div className="flex items-center gap-3">
                { totalPages <= 8 && (
                    <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                        { Array.from({ length: totalPages }, (_, i)=> i + 1).map(n => (
                            <span key={ n } className={`h-1.5 rounded-full transition-all duration-300 ${n === page ? 'w-6 bg-zinc-950 dark:bg-white' : 'w-1.5 bg-zinc-900/15 dark:bg-white/20'}`} />
                        ))}
                    </div>
                )}
                <p className="text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
                    Página <span className="font-medium text-zinc-950 dark:text-white">{ page }</span> de { totalPages }
                </p>
            </div>
            <button type="button" className={ boton } disabled={ page >= totalPages } onClick={ ()=> setPage(page + 1) }>
                <span className="hidden sm:inline">Siguiente</span> <FiArrowRight />
            </button>
        </nav>
    )
};

export default Pagination;
