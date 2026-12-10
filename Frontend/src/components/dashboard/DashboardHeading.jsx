import { FiPlus } from "react-icons/fi";

// Encabezado del panel. demo: versión decorativa para la vista previa de la home.
// En escritorio (lg) el botón vive en la barra lateral.
const DashboardHeading = ({ nombre, onNuevo, demo = false })=>(
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Hola, { nombre || 'de nuevo' } 👋</p>
            <h1 className="mt-1.5 text-4xl font-semibold tracking-[-0.04em] text-zinc-950 dark:text-white sm:text-5xl">
                Tus <span className="text-gradient pr-1 font-display font-normal italic tracking-normal">enlaces</span>
            </h1>
        </div>
        <button
            type="button"
            onClick={ onNuevo }
            tabIndex={ demo ? -1 : undefined }
            className="btn h-11 rounded-xl bg-zinc-950 px-5 lg:hidden text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
            <FiPlus className="h-4 w-4" /> Nuevo enlace
            <kbd className="ml-1 hidden rounded-md border border-white/20 px-1.5 font-sans text-[11px] font-medium text-white/60 dark:border-zinc-950/15 dark:text-zinc-500 sm:inline">N</kbd>
        </button>
    </div>
);

export default DashboardHeading;
