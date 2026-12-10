import { forwardRef } from "react";
import { FiSearch, FiX } from "react-icons/fi";

// Buscador del panel. demo: versión decorativa para la vista previa de la home.
const SearchBar = forwardRef(({ value = '', onChange, onLimpiar, demo = false }, ref)=>(
    <div className="relative">
        <label htmlFor={ demo ? undefined : "buscar" } className="sr-only">Buscar por alias</label>
        <FiSearch aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
            ref={ ref }
            id={ demo ? undefined : "buscar" }
            type="search"
            value={ value }
            onChange={ onChange }
            readOnly={ demo }
            tabIndex={ demo ? -1 : undefined }
            placeholder="Buscar por alias…"
            className="h-12 w-full rounded-2xl border border-zinc-900/10 bg-white/70 pl-11 pr-12 text-sm text-zinc-900 shadow-sm outline-none backdrop-blur-xl transition placeholder:text-zinc-400 focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-white/10 dark:bg-zinc-900/50 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-primary-light [&::-webkit-search-cancel-button]:hidden"
        />
        { value ? (
            <button type="button" onClick={ onLimpiar } className="btn-icon absolute right-2 z-10 top-1/2 h-8 w-8 -translate-y-1/2" aria-label="Limpiar búsqueda">
                <FiX className="h-4 w-4" />
            </button>
        ) : (
            <kbd aria-hidden="true" className="pointer-events-none absolute right-3 z-10 top-1/2 hidden -translate-y-1/2 rounded-md border border-zinc-900/10 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-400 sm:block">/</kbd>
        )}
    </div>
));

SearchBar.displayName = "SearchBar";

export default SearchBar;
