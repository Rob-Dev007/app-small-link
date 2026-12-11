import { createContext, useState, useEffect } from "react";

const ThemeContext = createContext();

const CLAVE = 'tema';
const consulta = () => window.matchMedia('(prefers-color-scheme: dark)');

// preferencia: lo que eligió la persona ('light' | 'dark' | 'system')
// theme: el tema que se ve realmente ('light' | 'dark')
export const ThemeProvider = ({ children })=>{
    const [ preferencia, setPreferencia ] = useState(()=> localStorage.getItem(CLAVE) || 'system');
    const [ sistemaOscuro, setSistemaOscuro ] = useState(()=> consulta().matches);

    useEffect(()=>{
      const mq = consulta();
      const alCambiar = (e)=> setSistemaOscuro(e.matches);
      mq.addEventListener('change', alCambiar);
      return ()=> mq.removeEventListener('change', alCambiar);
    },[]);

    const theme = preferencia === 'system' ? (sistemaOscuro ? 'dark' : 'light') : preferencia;

    useEffect(()=>{
      document.documentElement.classList.toggle('dark', theme === 'dark');
    },[theme]);

    const cambiarTema = (valor)=>{
      setPreferencia(valor);
      localStorage.setItem(CLAVE, valor);
    };

    return(
        <ThemeContext.Provider
        value={{
            theme,
            preferencia,
            cambiarTema,
            lightTheme: ()=> cambiarTema('light'),
            darkTheme: ()=> cambiarTema('dark'),
            detectSystem: ()=> cambiarTema('system'),
        }}>
            { children }
        </ThemeContext.Provider>
    );
};

export default ThemeContext;
