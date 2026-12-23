import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

// Ruta comodín (*): antes una dirección inexistente mostraba una página en blanco
const NoEncontrada = ()=>(
    <section className="container-app flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary dark:text-primary-light">Error 404</p>
        <h1 className="mt-3 font-display text-5xl tracking-tight text-zinc-950 dark:text-white sm:text-6xl">Esta página no existe</h1>
        <p className="mt-4 max-w-md text-zinc-600 dark:text-zinc-400">
            Puede que la dirección esté mal escrita o que la página se haya movido.
        </p>
        <Link to="/" className="btn-premium mt-8 h-12 px-6">
            <FiArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al inicio
        </Link>
    </section>
);

export default NoEncontrada;
