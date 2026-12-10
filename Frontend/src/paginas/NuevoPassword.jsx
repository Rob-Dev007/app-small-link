import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FiLock } from "react-icons/fi";
import Alerta from "../helpers/Alerta";
import clienteAxios from "../config/axios";
import Input from "../utils/input";
import AuthLayout from "../components/AuthLayout";
import Spinner from "../components/ui/Spinner";

const NuevoPassword = ()=>{
    const [ password, setPassword ] = useState('');
    const [ estado, setEstado ] = useState('comprobando'); // comprobando | valido | invalido | listo
    const [ alerta, setAlerta ] = useState({});
    const [ enviando, setEnviando ] = useState(false);

    const { token } = useParams();

    useEffect(()=>{
        const comprobarTkn = async()=>{
            try {
                await clienteAxios(`user/olvide-password/${token}`);
                setEstado('valido');
            } catch {
                setEstado('invalido');
            }
        };
        comprobarTkn();
    },[token]);

    const handleSubmit = async e =>{
        e.preventDefault();

        if(password.length < 8){
            setAlerta({ msg: 'La contraseña debe tener al menos 8 caracteres', error: true });
            return;
        }

        setEnviando(true);
        try{
            const { data } = await clienteAxios.post(`user/olvide-password/${token}`, { password });
            setAlerta({ msg: data.msg, error: false });
            setEstado('listo');
        }catch(error){
            setAlerta({
                msg: error.response?.data?.msg || 'No se pudo cambiar la contraseña',
                error: true
            });
        }finally{
            setEnviando(false);
        }
    };

    return(
        <AuthLayout titulo="Crea una contraseña nueva" subtitulo="Elige una contraseña que no uses en otros sitios.">
            { estado === 'comprobando' && (
                <div className="flex justify-center py-8 text-primary dark:text-primary-light"><Spinner className="h-6 w-6" /></div>
            )}

            { estado === 'invalido' && (
                <div className="space-y-5">
                    <Alerta alerta={{ msg: 'Este enlace no es válido o ya se usó. Pide uno nuevo.', error: true }} />
                    <Link to="/olvide-password" className="btn-primary w-full py-3">Pedir un enlace nuevo</Link>
                </div>
            )}

            { estado === 'valido' && (
                <form onSubmit={ handleSubmit } noValidate className="space-y-5">
                    <Input label="Contraseña nueva" type="password" name="password" value={ password }
                        onChange={ e => { setPassword(e.target.value); if(alerta.msg) setAlerta({}); } }
                        placeholder="Mínimo 8 caracteres" icon={ FiLock } autoComplete="new-password" autoFocus />
                    <Alerta alerta={ alerta } />
                    <button type="submit" disabled={ enviando } className="btn-primary w-full py-3">
                        { enviando ? <><Spinner /> Guardando…</> : 'Guardar contraseña' }
                    </button>
                </form>
            )}

            { estado === 'listo' && (
                <div className="space-y-5">
                    <Alerta alerta={ alerta } />
                    <Link to="/login" className="btn-primary w-full py-3">Iniciar sesión</Link>
                </div>
            )}
        </AuthLayout>
    )
};

export default NuevoPassword;
