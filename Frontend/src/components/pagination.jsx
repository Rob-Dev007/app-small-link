import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import useUrl from "../hooks/useUrl";

const Pagination = ()=>{
    const { page, setPage, totalPages } = useUrl();

    if(totalPages <= 1) return null;

    return(
        <nav aria-label="Paginación" className="mt-8 flex items-center justify-between gap-4">
            <button type="button" className="btn-secondary" disabled={ page <= 1 } onClick={ ()=> setPage(page - 1) }>
                <FiChevronLeft /> Anterior
            </button>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
                Página <strong className="text-slate-900 dark:text-white">{ page }</strong> de { totalPages }
            </p>
            <button type="button" className="btn-secondary" disabled={ page >= totalPages } onClick={ ()=> setPage(page + 1) }>
                Siguiente <FiChevronRight />
            </button>
        </nav>
    )
};

export default Pagination;
