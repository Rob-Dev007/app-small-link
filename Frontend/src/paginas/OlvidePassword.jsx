import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import Alerta from "../helpers/Alerta";
import clienteAxios from "../config/axios";
import Input from "../utils/input";
import AuthLayout from "../components/AuthLayout";
import Spinner from "../components/ui/Spinner";

const OlvidePassword = ()=>{
    const [ correo, setCorreo ] = useState('');
    const [ alerta, setAlerta ] = useState({});
    const [ enviando, setEnviando ] = useState(false);

    const handleSubmit = async e=>{
        e.preventDefault();

        if(!/^\S+@\S+\.\S+$/.test(correo.trim())){
            setAlerta({ msg: 'Escribe un correo válido', error: true });
            return;
        }

        setEnviando(true);
        try{
            const { data } = await clienteAxios.post('/user/olvide-password', { correo: correo.trim() });
            setAlerta({ msg: data.msg, error: false });
        }catch(error){
            setAlerta({
                msg: error.response?.data?.msg || 'Error del servidor, inténtalo de nuevo',
                error: true
            });
        }finally{
            setEnviando(false);
        }
    };

    const changeEvent = (e)=>{
        setCorreo(e.target.value);
        if(alerta.msg) setAlerta({});
    };

    return(
        <AuthLayout
            titulo="Recupera tu" acento="acceso"
            subtitulo="Te enviaremos un correo con un enlace para crear una contraseña nueva."
            pie={<>¿Te acordaste? <Link to="/login" className="link">Inicia sesión</Link></>}
        >
            <form onSubmit={ handleSubmit } noValidate className="space-y-5">
                <Input label="Correo" type="email" name="correo" value={ correo } onChange={ changeEvent }
                    placeholder="tu@correo.com" icon={ FiMail } autoComplete="email" autoFocus />
                <Alerta alerta={ alerta } />
                <button type="submit" disabled={ enviando } className="btn-premium h-12 w-full">
                    { enviando ? <><Spinner /> Enviando…</> : 'Enviar instrucciones' }
                </button>
            </form>
        </AuthLayout>
    )
};

export default OlvidePassword;
