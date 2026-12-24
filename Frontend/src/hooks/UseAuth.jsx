import { useContext } from "react";
import AuthContext from "../context/AuthProvider";

// Falla en voz alta si se usa fuera de su proveedor, en vez de devolver undefined
// y romper más tarde con un "Cannot read properties of undefined" difícil de rastrear.
const UseAuth = ()=>{
    const contexto = useContext(AuthContext);
    if(contexto === undefined){
        throw new Error('UseAuth debe usarse dentro de <AuthProvider>');
    }
    return contexto;
};

export default UseAuth;
