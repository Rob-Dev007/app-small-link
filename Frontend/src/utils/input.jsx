import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

// Campo de formulario con etiqueta, ayuda opcional, icono y botón para ver la contraseña.
// Acepta onChange o changeEvent (nombre antiguo).
const Input = ({
    label, name, type = "text", value, placeholder, changeEvent, onChange,
    as = "input", hint, icon: Icono, autoComplete, maxLength, autoFocus, required,
})=>{
    const [ visible, setVisible ] = useState(false);
    const esPassword = type === "password";
    const id = `campo-${name}`;
    const comun = {
        id, name, value, placeholder, maxLength, autoFocus, required,
        onChange: onChange || changeEvent,
        "aria-describedby": hint ? `${id}-ayuda` : undefined,
    };

    return (
        <div>
            { label && <label htmlFor={ id } className="field-label">{ label }</label> }
            { as === "textarea" ? (
                <textarea { ...comun } rows={ 3 } className="field-input resize-none" />
            ) : (
                <div className="relative">
                    { Icono && (
                        <Icono aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                    )}
                    <input
                        { ...comun }
                        type={ esPassword && visible ? "text" : type }
                        autoComplete={ autoComplete }
                        className={`field-input ${Icono ? "pl-10" : ""} ${esPassword ? "pr-11" : ""}`}
                    />
                    { esPassword && (
                        <button
                            type="button"
                            onClick={ ()=> setVisible(v => !v) }
                            aria-label={ visible ? "Ocultar contraseña" : "Mostrar contraseña" }
                            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-200"
                        >
                            { visible ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" /> }
                        </button>
                    )}
                </div>
            )}
            { hint && <p id={ `${id}-ayuda` } className="field-hint">{ hint }</p> }
        </div>
    );
};

export default Input;
