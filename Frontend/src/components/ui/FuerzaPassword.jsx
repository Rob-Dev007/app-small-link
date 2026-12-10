import { FiCheck, FiX } from "react-icons/fi";

// Medidor orientativo: solo el mínimo de 8 caracteres es obligatorio (como en el backend)
const nivel = (pw)=>{
    if(!pw) return 0;
    let puntos = 0;
    if(pw.length >= 8) puntos++;
    if(pw.length >= 12) puntos++;
    if(/[a-z]/.test(pw) && /[A-Z]/.test(pw)) puntos++;
    if(/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) puntos++;
    return pw.length < 8 ? 1 : Math.max(1, puntos);
};

const ETIQUETAS = ['', 'Débil', 'Aceptable', 'Buena', 'Excelente'];
const COLORES = ['', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500', 'bg-gradient-to-r from-emerald-500 to-cyan-400'];

const Requisito = ({ ok, children })=>(
    <li className={`flex items-center gap-1.5 transition ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-400 dark:text-zinc-500'}`}>
        { ok ? <FiCheck className="h-3.5 w-3.5" /> : <FiX className="h-3.5 w-3.5" /> } { children }
    </li>
);

const FuerzaPassword = ({ password, repetir })=>{
    const n = nivel(password);
    if(!password && !repetir) return null;

    return(
        <div className="space-y-3" aria-live="polite">
            <div>
                <div className="flex gap-1.5">
                    { [1, 2, 3, 4].map(i => (
                        <span key={ i } className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-900/10 dark:bg-white/10">
                            <span className={`block h-full rounded-full transition-all duration-500 ${i <= n ? `w-full ${COLORES[n]}` : 'w-0'}`} />
                        </span>
                    ))}
                </div>
                { n > 0 && <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">Seguridad: <span className="font-medium text-zinc-800 dark:text-zinc-200">{ ETIQUETAS[n] }</span></p> }
            </div>
            <ul className="grid grid-cols-2 gap-1.5 text-xs">
                <Requisito ok={ password.length >= 8 }>8 caracteres o más</Requisito>
                <Requisito ok={ Boolean(repetir) && password === repetir }>Las contraseñas coinciden</Requisito>
            </ul>
        </div>
    );
};

export default FuerzaPassword;
