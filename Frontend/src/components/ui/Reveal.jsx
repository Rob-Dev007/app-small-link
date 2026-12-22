import { useEffect, useRef, useState } from "react";

// Muestra su contenido con una transición suave cuando entra en pantalla.
// Con "reducir movimiento" activado en el sistema aparece sin animación (ver index.css).
const Reveal = ({ as: Tag = "div", delay = 0, className = "", children, ...resto })=>{
    const ref = useRef(null);
    // Sin IntersectionObserver (navegadores muy antiguos) se muestra desde el principio
    const [ visible, setVisible ] = useState(()=> !("IntersectionObserver" in window));

    useEffect(()=>{
        const el = ref.current;
        if(!el || visible) return;
        const io = new IntersectionObserver(([ entrada ])=>{
            if(entrada.isIntersecting){
                setVisible(true);
                io.disconnect();
            }
        }, { rootMargin: "0px 0px -8% 0px" });
        io.observe(el);
        return ()=> io.disconnect();
    },[visible]);

    return(
        <Tag
            ref={ ref }
            style={ delay ? { transitionDelay: `${delay}ms` } : undefined }
            className={`reveal ${visible ? "is-visible" : ""} ${className}`}
            { ...resto }
        >
            { children }
        </Tag>
    );
};

export default Reveal;
