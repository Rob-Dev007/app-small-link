import { useContext } from "react";
import ThemeContext from "../context/themeProvider";

// Falla en voz alta si se usa fuera de su proveedor, en vez de devolver undefined
// y romper más tarde con un "Cannot read properties of undefined" difícil de rastrear.
const UseTheme = ()=>{
    const contexto = useContext(ThemeContext);
    if(contexto === undefined){
        throw new Error('UseTheme debe usarse dentro de <ThemeProvider>');
    }
    return contexto;
};

export default UseTheme;
