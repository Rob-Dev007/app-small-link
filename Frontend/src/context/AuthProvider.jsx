import { useState, useEffect, createContext } from "react";
import clienteAxios, { SESION_CADUCADA } from "../config/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children })=>{

    const [ cargando, setCargando ] = useState(true);
    const [ auth, setAuth ] = useState({});

    useEffect(()=>{
        const autenticarUsuario = async ()=>{
            const token = localStorage.getItem('token');

            if(!token){
                setCargando(false);
                return;
            };

            try{
                // El interceptor de clienteAxios añade el token
                const { data } = await clienteAxios('/user/perfil');
                // El backend responde { user: {...} }; el resto de la app usa auth._id, auth.nombres…
                setAuth(data.user ?? data);
            }catch(error){
                // Token caducado o inválido: se descarta. Si es un fallo de red, se conserva.
                if([401, 403].includes(error.response?.status)) localStorage.removeItem('token');
                setAuth({});
            }
            setCargando(false);
        };
        autenticarUsuario();
    },[]);

    // Cualquier petición que reciba 401 cierra la sesión: RutaProtegida lleva al login
    useEffect(()=>{
        const alCaducar = ()=> setAuth({});
        window.addEventListener(SESION_CADUCADA, alCaducar);
        return ()=> window.removeEventListener(SESION_CADUCADA, alCaducar);
    },[]);

    const cerrarSesion = ()=>{
        localStorage.removeItem('token');
        setAuth({})
    };

    return (
        <AuthContext.Provider 
            value = {{
                auth,
                setAuth,
                cargando,
                cerrarSesion
            }}
        >
            { children }
        </AuthContext.Provider>
    );
};

export default AuthContext;