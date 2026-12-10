import { useEffect } from "react";
import { createPortal } from "react-dom";
import { FiLink2, FiPlus, FiEdit2, FiX } from "react-icons/fi";
import Input from "../utils/input";
import Alerta from "../helpers/Alerta";
import Spinner from "./ui/Spinner";
import { aliasFinal } from "../helpers/aliasUrl";
import { DOMINIO_CORTO } from "../config/enlaces";

const LinkModal = ({ editando, formData, onChange, onSubmit, onClose, alerta, enviando })=>{
    const { urlDestino, customUrl, descripcion } = formData;
    const alias = aliasFinal(customUrl);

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

    // Portal: la página usa transform (animación) y eso confinaría "fixed"
    return createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-modal">
            <div className="absolute inset-0 animate-[fade-up_0.3s_ease-out_both] bg-zinc-950/40 backdrop-blur-md dark:bg-black/60" onClick={ onClose } aria-hidden="true" />

            <form
                onSubmit={ onSubmit }
                noValidate
                className="relative max-h-[92vh] w-full animate-fade-up overflow-y-auto rounded-t-3xl border border-zinc-900/10 bg-white shadow-[0_40px_120px_-20px_rgba(24,24,27,0.45)] dark:border-white/10 dark:bg-zinc-900 sm:max-w-lg sm:rounded-3xl"
            >
                {/* Línea de color superior */}
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />

                <div className="relative flex items-start justify-between gap-4 px-6 pb-2 pt-6 sm:px-7">
                    <div className="flex items-center gap-3.5">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/25">
                            { editando ? <FiEdit2 className="h-5 w-5" /> : <FiPlus className="h-5 w-5" /> }
                        </span>
                        <div>
                            <h2 id="titulo-modal" className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">{ editando ? 'Editar enlace' : 'Nuevo enlace' }</h2>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                { editando ? 'El enlace corto se mantiene.' : 'Pega la dirección y elige un alias.' }
                            </p>
                        </div>
                    </div>
                    <button type="button" onClick={ onClose } className="btn-icon -mr-2 rounded-full" aria-label="Cerrar">
                        <FiX className="h-5 w-5" />
                    </button>
                </div>

                <div className="relative space-y-5 px-6 py-5 sm:px-7">
                    <Input label="URL de destino" type="url" name="urlDestino" value={ urlDestino } onChange={ onChange }
                        placeholder="https://ejemplo.com/pagina" icon={ FiLink2 } autoFocus maxLength={ 2048 } />

                    <div>
                        <Input label="Alias (opcional)" name="customUrl" value={ customUrl } onChange={ onChange }
                            placeholder="mi-enlace" maxLength={ 50 } />
                        {/* Vista previa del enlace final */}
                        <div className="mt-2.5 rounded-xl bg-gradient-to-r from-indigo-500/30 via-fuchsia-400/20 to-cyan-400/30 p-px">
                            <div className="rounded-[11px] bg-zinc-50 px-3.5 py-2.5 dark:bg-zinc-950">
                                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Tu enlace quedará así</p>
                                <p className="mt-0.5 break-all text-sm" aria-live="polite">
                                    <span className="text-zinc-400 dark:text-zinc-500">{ DOMINIO_CORTO }/</span>
                                    <span className="font-semibold text-zinc-950 dark:text-white">{ alias || 'código-aleatorio' }</span>
                                </p>
                            </div>
                        </div>
                        <p className="field-hint">Espacios y tildes se convierten solos. Déjalo vacío para un código aleatorio.</p>
                    </div>

                    <div>
                        <Input label="Descripción (opcional)" as="textarea" name="descripcion" value={ descripcion } onChange={ onChange }
                            placeholder="¿Para qué es este enlace?" maxLength={ 300 } />
                        <p className="field-hint text-right tabular-nums">{ descripcion.length }/300</p>
                    </div>

                    <Alerta alerta={ alerta } />
                </div>

                <div className="relative flex flex-col-reverse gap-2 border-t border-zinc-900/5 px-6 py-4 dark:border-white/10 sm:flex-row sm:justify-end sm:px-7">
                    <button type="button" onClick={ onClose } className="btn-ghost h-11 rounded-xl">Cancelar</button>
                    <button type="submit" disabled={ enviando } className="btn h-11 rounded-xl bg-zinc-950 px-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
                        { enviando ? <><Spinner /> Guardando…</> : editando ? 'Guardar cambios' : 'Crear enlace' }
                    </button>
                </div>
            </form>
        </div>,
        document.body
    );
};

export default LinkModal;
