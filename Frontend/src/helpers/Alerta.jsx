import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";

const Alerta = ({ alerta })=>{
    if(!alerta?.msg) return null;
    const Icono = alerta.error ? FiAlertCircle : FiCheckCircle;

    return(
        <div
            role={ alerta.error ? "alert" : "status" }
            className={`flex animate-fade-up items-center justify-center gap-2.5 rounded-xl border px-3.5 py-3 text-center text-sm ${
                alerta.error
                    ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
            }`}
        >
            <Icono aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{ alerta.msg }</span>
        </div>
    )
};

export default Alerta;
