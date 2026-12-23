import { useContext } from "react";
import UrlContext from "../context/UrlProvider";

// Falla en voz alta si se usa fuera de su proveedor, en vez de devolver undefined
// y romper más tarde con un "Cannot read properties of undefined" difícil de rastrear.
const useUrl = ()=>{
    const contexto = useContext(UrlContext);
    if(contexto === undefined){
        throw new Error('useUrl debe usarse dentro de <UrlProvider>');
    }
    return contexto;
};

export default useUrl;
