import { useState, useEffect, createContext } from "react";
import clienteAxios from "../config/axios";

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

            const config = {
                headers: {
                    "Content-Type" : "application/json",
                    Authorization : `Bearer ${token}`
                }
            };

            try{
                const { data } = await clienteAxios('/user/perfil', config);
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