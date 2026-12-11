import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import Alerta from "../helpers/Alerta.jsx";
import clienteAxios from "../config/axios.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Spinner from "../components/ui/Spinner.jsx";

const ConfirmarCuenta = ()=>{
    const [ cuentaConfirmada, setCuentaConfirmada ] = useState(false);
    const [ cargando, setCargando ] = useState(true);
    const [ alerta, setAlerta ] = useState({});
    const pedido = useRef(false);

    const { id } = useParams();

    useEffect(()=>{
        // En desarrollo StrictMode monta dos veces: el token solo sirve una vez
        if(pedido.current) return;
        pedido.current = true;

        const confirmarCuenta = async()=>{
            try{
                const { data } = await clienteAxios(`/user/confirmar/${id}`);
                setAlerta({ msg: data.msg, error: false });
                setCuentaConfirmada(true);
            }catch(error){
                setAlerta({
                    msg: error.response?.data?.msg || 'No se pudo confirmar la cuenta',
                    error: true
                });
            }
            setCargando(false);
        };
        confirmarCuenta();
    },[id]);

    return(
        <AuthLayout titulo="Confirma tu" acento="cuenta" subtitulo="Un paso más y podrás empezar a gestionar tus enlaces.">
            { cargando ? (
                <div className="flex justify-center py-8 text-primary dark:text-primary-light"><Spinner className="h-6 w-6" /></div>
            ) : (
                <div className="space-y-5">
                    <Alerta alerta={ alerta } />
                    { cuentaConfirmada && <Link to="/login" className="btn-premium h-12 w-full">Iniciar sesión</Link> }
                </div>
            )}
        </AuthLayout>
    )
};

export default ConfirmarCuenta;
