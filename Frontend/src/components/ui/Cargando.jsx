import Spinner from "./Spinner";

// Mientras se descarga una página (rutas con lazy)
const Cargando = ({ className = "min-h-[60vh]" })=>(
    <div className={`flex items-center justify-center text-primary dark:text-primary-light ${className}`}>
        <Spinner className="h-8 w-8" />
        <span className="sr-only">Cargando…</span>
    </div>
);

export default Cargando;
