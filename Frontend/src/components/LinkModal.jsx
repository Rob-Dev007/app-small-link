import { useEffect } from "react";
import { FiLink2, FiX } from "react-icons/fi";
import Input from "../utils/input";
import Alerta from "../helpers/Alerta";
import Spinner from "./ui/Spinner";
import { aliasFinal } from "../helpers/aliasUrl";
import { DOMINIO_CORTO } from "../config/enlaces";

const LinkModal = ({ editando, formData, onChange, onSubmit, onClose, alerta, enviando })=>{
    const { urlDestino, customUrl, descripcion } = formData;

    // Cerrar con Escape y bloquear el scroll de fondo
    useEffect(()=>{
        const alPulsar = (e)=>{ if(e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', alPulsar);
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return ()=>{
            document.removeEventListener('keydown', alPulsar);
            document.body.style.overflow = anterior;
        };
    },[onClose]);

    return(
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-modal">
            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={ onClose } aria-hidden="true" />

            <form
                onSubmit={ onSubmit }
                noValidate
                className="relative max-h-[92vh] w-full animate-fade-up overflow-y-auto rounded-t-2xl bg-white shadow-2xl dark:bg-zinc-900 sm:max-w-lg sm:rounded-2xl"
            >
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-zinc-800">
                    <div>
                        <h2 id="titulo-modal" className="text-lg font-semibold">{ editando ? 'Editar enlace' : 'Nuevo enlace' }</h2>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-zinc-400">
                            { editando ? 'Los cambios se aplican al momento.' : 'Pega la dirección y, si quieres, elige un alias.' }
                        </p>
                    </div>
                    <button type="button" onClick={ onClose } className="btn-icon -mr-2" aria-label="Cerrar">
                        <FiX className="h-5 w-5" />
                    </button>
                </div>

                <div className="space-y-5 px-6 py-5">
                    <Input label="URL de destino" type="url" name="urlDestino" value={ urlDestino } onChange={ onChange }
                        placeholder="https://ejemplo.com/pagina" icon={ FiLink2 } autoFocus maxLength={ 2048 } />

                    <div>
                        <label htmlFor="campo-customUrl" className="field-label">
                            Alias <span className="font-normal text-slate-400 dark:text-zinc-500">(opcional)</span>
                        </label>
                        <input
                            id="campo-customUrl"
                            name="customUrl"
                            value={ customUrl }
                            onChange={ onChange }
                            maxLength={ 50 }
                            placeholder="mi-enlace"
                            aria-describedby="ayuda-alias"
                            className="field-input"
                        />
                        <p id="ayuda-alias" className="field-hint">
                            { customUrl
                                ? <>Quedará así: <strong className="break-all text-slate-700 dark:text-zinc-200">{ DOMINIO_CORTO }/{ aliasFinal(customUrl) }</strong></>
                                : 'Espacios y tildes se convierten solos. Déjalo vacío para usar un código aleatorio.' }
                        </p>
                    </div>

                    <div>
                        <Input label="Descripción (opcional)" as="textarea" name="descripcion" value={ descripcion } onChange={ onChange }
                            placeholder="¿Para qué es este enlace?" maxLength={ 300 } />
                        <p className="field-hint text-right">{ descripcion.length }/300</p>
                    </div>

                    <Alerta alerta={ alerta } />
                </div>

                <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:justify-end">
                    <button type="button" onClick={ onClose } className="btn-secondary">Cancelar</button>
                    <button type="submit" disabled={ enviando } className="btn-primary">
                        { enviando ? <><Spinner /> Guardando…</> : editando ? 'Guardar cambios' : 'Crear enlace' }
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LinkModal;
