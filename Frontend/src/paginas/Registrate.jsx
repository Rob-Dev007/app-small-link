import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMail, FiLock, FiCheckCircle, FiArrowRight } from "react-icons/fi";
import Alerta from "../helpers/Alerta.jsx";
import clienteAxios from "../config/axios.jsx";
import Input from "../utils/input.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import FuerzaPassword from "../components/ui/FuerzaPassword.jsx";

const VACIO = { nombres: '', apellidos: '', correo: '', password: '', repetirPassword: '' };

const Registrate = ()=>{
    const [ formData, setFormData ] = useState(VACIO);
    const [ alerta, setAlerta ] = useState({});
    const [ enviando, setEnviando ] = useState(false);
    const [ registrado, setRegistrado ] = useState('');

    const { nombres, apellidos, correo, password, repetirPassword } = formData;

    const handleSubmit = async e=>{
        e.preventDefault();

        if([nombres, apellidos, correo, password, repetirPassword].some(v => !v.trim())){
            setAlerta({ msg: 'Completa todos los campos', error: true });
            return;
        }
        if(password.length < 8){
            setAlerta({ msg: 'La contraseña debe tener al menos 8 caracteres', error: true });
            return;
        }
        if(password !== repetirPassword){
            setAlerta({ msg: 'Las contraseñas no coinciden', error: true });
            return;
        }

        setAlerta({});
        setEnviando(true);
        try{
            await clienteAxios.post('/user', {
                nombres: nombres.trim(), apellidos: apellidos.trim(), correo: correo.trim(), password
            });
            setRegistrado(correo.trim());
            setFormData(VACIO);
        }catch(error){
            setAlerta({
                msg: error.response?.data?.msg || 'No se pudo crear la cuenta. Inténtalo de nuevo.',
                error: true
            });
        }finally{
            setEnviando(false);
        }
    };

    const handleEvent = (e)=>{
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if(alerta.msg) setAlerta({});
    };

    if(registrado){
        return(
            <AuthLayout titulo="Revisa tu" acento="correo">
                <div className="text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                        <FiCheckCircle className="h-7 w-7" />
                    </span>
                    <p className="mt-5 text-slate-600 dark:text-zinc-400">
                        Enviamos un enlace de confirmación a <strong className="text-slate-900 dark:text-white">{ registrado }</strong>.
                        Ábrelo para activar tu cuenta y después inicia sesión.
                    </p>
                    <Link to="/login" className="btn-premium mt-8 h-12 w-full">Ir a iniciar sesión</Link>
                </div>
            </AuthLayout>
        );
    }

    return(
        <AuthLayout
            titulo="Crea tu" acento="cuenta"
            subtitulo="Es gratis y tardas menos de un minuto."
            pie={<>¿Ya tienes cuenta? <Link to="/login" className="link">Inicia sesión</Link></>}
        >
            <form onSubmit={ handleSubmit } noValidate className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="Nombres" name="nombres" value={ nombres } onChange={ handleEvent } placeholder="Ana" autoComplete="given-name" autoFocus />
                    <Input label="Apellidos" name="apellidos" value={ apellidos } onChange={ handleEvent } placeholder="Pérez" autoComplete="family-name" />
                </div>
                <Input label="Correo" type="email" name="correo" value={ correo } onChange={ handleEvent }
                    placeholder="tu@correo.com" icon={ FiMail } autoComplete="email" />
                <Input label="Contraseña" type="password" name="password" value={ password } onChange={ handleEvent }
                    placeholder="Mínimo 8 caracteres" icon={ FiLock } autoComplete="new-password" />
                <Input label="Repite la contraseña" type="password" name="repetirPassword" value={ repetirPassword } onChange={ handleEvent }
                    placeholder="Vuelve a escribirla" icon={ FiLock } autoComplete="new-password" />
                <FuerzaPassword password={ password } repetir={ repetirPassword } />
                <Alerta alerta={ alerta } />
                <button type="submit" disabled={ enviando } className="btn-premium h-12 w-full">
                    { enviando ? <><Spinner /> Creando cuenta…</> : <>Crear cuenta <FiArrowRight /></> }
                </button>
            </form>
        </AuthLayout>
    )
};

export default Registrate;
