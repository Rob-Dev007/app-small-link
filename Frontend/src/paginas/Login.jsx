import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { FiMail, FiLock, FiArrowRight } from "react-icons/fi";
import UseAuth from "../hooks/UseAuth";
import Alerta from "../helpers/Alerta";
import clienteAxios from "../config/axios";
import Input from "../utils/input";
import AuthLayout from "../components/AuthLayout";
import Spinner from "../components/ui/Spinner";

const Login = ()=>{
    const [ correo, setCorreo ] = useState('');
    const [ password, setPassword ] = useState('');
    const [ alerta, setAlerta ] = useState({});
    const [ enviando, setEnviando ] = useState(false);

    const navigate = useNavigate();
    const { setAuth } = UseAuth();

    const handleSubmit = async e=>{
        e.preventDefault();

        if(!correo.trim() || !password){
            setAlerta({ msg: 'Escribe tu correo y tu contraseña', error: true });
            return;
        }

        setEnviando(true);
        try{
            const { data } = await clienteAxios.post('user/login', { correo: correo.trim(), password });
            localStorage.setItem('token', data.token);
            setAuth(data);
            navigate('/dashboard');
        }catch(error){
            setAlerta({
                msg: error.response?.data?.msg || 'No se pudo iniciar sesión. Inténtalo de nuevo.',
                error: true
            });
            setEnviando(false);
        }
    };

    const limpiar = (setter)=> (e)=>{
        setter(e.target.value);
        if(alerta.msg) setAlerta({});
    };

    return(
        <AuthLayout
            titulo="Bienvenido" acento="de nuevo"
            subtitulo="Inicia sesión para ver y gestionar tus enlaces."
            pie={<>¿No tienes cuenta? <Link to="/registrar" className="link">Regístrate gratis</Link></>}
        >
            <form onSubmit={ handleSubmit } noValidate className="space-y-5">
                <Input label="Correo" type="email" name="correo" value={ correo } onChange={ limpiar(setCorreo) }
                    placeholder="tu@correo.com" icon={ FiMail } autoComplete="email" autoFocus />
                <div>
                    <Input label="Contraseña" type="password" name="password" value={ password } onChange={ limpiar(setPassword) }
                        placeholder="Tu contraseña" icon={ FiLock } autoComplete="current-password" />
                    <div className="mt-2 text-right">
                        <Link to="/olvide-password" className="link text-sm">¿Olvidaste tu contraseña?</Link>
                    </div>
                </div>
                <Alerta alerta={ alerta } />
                <button type="submit" disabled={ enviando } className="btn-premium h-12 w-full">
                    { enviando ? <><Spinner /> Entrando…</> : <>Iniciar sesión <FiArrowRight /></> }
                </button>
            </form>
        </AuthLayout>
    )
};

export default Login;
