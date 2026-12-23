import { useState } from "react";
import { FiCheck, FiLock, FiLogOut, FiMail, FiShield, FiUser } from "react-icons/fi";

import clienteAxios from "../config/axios";
import authConfig from "../config/authConfig";
import Input from "../utils/input";
import Alerta from "../helpers/Alerta";
import Spinner from "../components/ui/Spinner";
import FuerzaPassword from "../components/ui/FuerzaPassword";
import UseAuth from "../hooks/UseAuth";
import { toast } from "../helpers/toast";

const iniciales = ({ nombres = '', apellidos = '' } = {})=>
    `${nombres.trim()[0] || ''}${apellidos.trim()[0] || ''}`.toUpperCase() || '?';

const Seccion = ({ Icono, titulo, descripcion, children })=>(
    <section className="grid gap-6 rounded-3xl border border-zinc-900/10 bg-white/80 p-5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/60 sm:p-7 lg:grid-cols-[220px_1fr] lg:gap-10">
        <div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-cyan-400/15 text-primary ring-1 ring-inset ring-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/20">
                <Icono className="h-[1.1rem] w-[1.1rem]" />
            </span>
            <h2 className="mt-4 font-semibold text-zinc-950 dark:text-white">{ titulo }</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{ descripcion }</p>
        </div>
        <div className="min-w-0">{ children }</div>
    </section>
);

const mensajeError = (error, porDefecto)=> error?.response?.data?.msg || porDefecto;

const DatosPersonales = ()=>{
    const { auth, setAuth } = UseAuth();
    const [ datos, setDatos ] = useState({ nombres: auth?.nombres || '', apellidos: auth?.apellidos || '' });
    const [ alerta, setAlerta ] = useState({});
    const [ guardando, setGuardando ] = useState(false);

    const cambiado = datos.nombres.trim() !== (auth?.nombres || '') || datos.apellidos.trim() !== (auth?.apellidos || '');

    const handleChange = (e)=>{
        setDatos(prev => ({ ...prev, [e.target.name]: e.target.value }));
        if(alerta.msg) setAlerta({});
    };

    const handleSubmit = async (e)=>{
        e.preventDefault();
        const nombres = datos.nombres.trim();
        const apellidos = datos.apellidos.trim();
        if(!nombres || !apellidos){
            setAlerta({ msg: 'Escribe tu nombre y tus apellidos', error: true });
            return;
        }

        setGuardando(true);
        try {
            const { data } = await clienteAxios.put('/user/perfil', { nombres, apellidos }, authConfig());
            setAuth(prev => ({ ...prev, ...data.user }));
            setDatos({ nombres: data.user.nombres, apellidos: data.user.apellidos });
            toast({ icon: 'success', title: 'Datos actualizados' });
        } catch (error) {
            setAlerta({ msg: mensajeError(error, 'No se pudieron guardar los cambios'), error: true });
        } finally {
            setGuardando(false);
        }
    };

    return(
        <Seccion Icono={ FiUser } titulo="Datos personales" descripcion="Así te saludamos en el panel.">
            <form onSubmit={ handleSubmit } noValidate className="space-y-5">
                <div className="flex items-center gap-4">
                    <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-lg font-semibold text-white shadow-lg shadow-primary/25">
                        { iniciales({ nombres: datos.nombres, apellidos: datos.apellidos }) }
                    </span>
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-zinc-950 dark:text-white">
                            { [datos.nombres.trim(), datos.apellidos.trim()].filter(Boolean).join(' ') || 'Tu nombre' }
                        </p>
                        { auth?.correo && <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">{ auth.correo }</p> }
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Nombre" name="nombres" value={ datos.nombres } onChange={ handleChange } autoComplete="given-name" maxLength={ 50 } />
                    <Input label="Apellidos" name="apellidos" value={ datos.apellidos } onChange={ handleChange } autoComplete="family-name" maxLength={ 50 } />
                </div>

                <div>
                    <label htmlFor="campo-correo-cuenta" className="field-label">Correo</label>
                    <div className="relative">
                        <FiMail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input id="campo-correo-cuenta" type="email" value={ auth?.correo || '' } readOnly aria-describedby="campo-correo-cuenta-ayuda"
                            className="field-input cursor-not-allowed pl-10 text-zinc-500 dark:text-zinc-400" />
                    </div>
                    <p id="campo-correo-cuenta-ayuda" className="field-hint">El correo es tu usuario para iniciar sesión y no se puede cambiar.</p>
                </div>

                <Alerta alerta={ alerta } />

                <div className="flex justify-end">
                    <button type="submit" disabled={ !cambiado || guardando } className="btn-premium h-11 w-full rounded-xl px-6 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
                        { guardando ? <Spinner className="h-4 w-4" /> : <FiCheck className="h-4 w-4" /> }
                        Guardar cambios
                    </button>
                </div>
            </form>
        </Seccion>
    );
};

const VACIO = { actual: '', nueva: '', repetir: '' };

const CambiarPassword = ()=>{
    const [ datos, setDatos ] = useState(VACIO);
    const [ alerta, setAlerta ] = useState({});
    const [ guardando, setGuardando ] = useState(false);

    const handleChange = (e)=>{
        setDatos(prev => ({ ...prev, [e.target.name]: e.target.value }));
        if(alerta.msg) setAlerta({});
    };

    const handleSubmit = async (e)=>{
        e.preventDefault();
        const { actual, nueva, repetir } = datos;

        if(!actual || !nueva || !repetir){
            setAlerta({ msg: 'Completa los tres campos', error: true });
            return;
        }
        if(nueva.length < 8){
            setAlerta({ msg: 'La nueva contraseña debe tener al menos 8 caracteres', error: true });
            return;
        }
        if(nueva !== repetir){
            setAlerta({ msg: 'Las contraseñas nuevas no coinciden', error: true });
            return;
        }

        setGuardando(true);
        try {
            const { data } = await clienteAxios.put('/user/password', { actual, nueva }, authConfig());
            // El backend cierra las demás sesiones y devuelve un token nuevo para esta
            if(data.token) localStorage.setItem('token', data.token);
            setDatos(VACIO);
            setAlerta({ msg: 'Contraseña actualizada. Se cerró la sesión en tus otros dispositivos.' });
            toast({ icon: 'success', title: 'Contraseña actualizada' });
        } catch (error) {
            setAlerta({ msg: mensajeError(error, 'No se pudo cambiar la contraseña'), error: true });
        } finally {
            setGuardando(false);
        }
    };

    return(
        <Seccion Icono={ FiShield } titulo="Contraseña" descripcion="Te pediremos la actual para confirmar que eres tú.">
            <form onSubmit={ handleSubmit } noValidate className="space-y-5">
                <Input label="Contraseña actual" name="actual" type="password" value={ datos.actual } onChange={ handleChange } autoComplete="current-password" icon={ FiLock } />
                <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Nueva contraseña" name="nueva" type="password" value={ datos.nueva } onChange={ handleChange } autoComplete="new-password" />
                    <Input label="Repite la nueva" name="repetir" type="password" value={ datos.repetir } onChange={ handleChange } autoComplete="new-password" />
                </div>
                <FuerzaPassword password={ datos.nueva } repetir={ datos.repetir } />

                <Alerta alerta={ alerta } />

                <div className="flex justify-end">
                    <button type="submit" disabled={ guardando } className="btn-premium h-11 w-full rounded-xl px-6 disabled:opacity-60 sm:w-auto">
                        { guardando ? <Spinner className="h-4 w-4" /> : <FiShield className="h-4 w-4" /> }
                        Cambiar contraseña
                    </button>
                </div>
            </form>
        </Seccion>
    );
};

const Sesion = ()=>{
    const { cerrarSesion } = UseAuth();

    return(
        <Seccion Icono={ FiLogOut } titulo="Sesión" descripcion="Tu sesión dura 30 días en este navegador.">
            <div className="flex flex-col gap-4 rounded-2xl border border-zinc-900/10 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                    ¿Usas un ordenador compartido? Cierra la sesión al terminar.
                </p>
                <button type="button" onClick={ cerrarSesion } className="btn h-10 shrink-0 rounded-xl border border-red-500/20 bg-red-500/10 px-4 text-red-700 hover:bg-red-500/15 dark:text-red-300">
                    <FiLogOut className="h-4 w-4" /> Cerrar sesión
                </button>
            </div>
        </Seccion>
    );
};

const Configuracion = ()=>(
    <div className="animate-fade-up space-y-8">
        <div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Configuración</p>
            <h1 className="mt-1.5 text-4xl font-semibold tracking-[-0.04em] text-zinc-950 dark:text-white sm:text-5xl">
                Tu <span className="text-gradient pr-1 font-display font-normal italic tracking-normal">cuenta</span>
            </h1>
        </div>
        <DatosPersonales />
        <CambiarPassword />
        <Sesion />
    </div>
);

export default Configuracion;
