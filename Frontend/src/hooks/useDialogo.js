import { useEffect, useRef } from "react";

// Comportamiento común de los diálogos modales (antes copiado en cada uno):
// - Escape cierra.
// - Bloquea el scroll de la página de fondo.
// - Atrapa el foco: Tab y Shift+Tab recorren solo el diálogo.
// - El resto de la app (#root) queda `inert`: ni el teclado ni el lector de pantalla llegan a ella.
// - Al cerrar, el foco vuelve al botón que lo abrió.
//
// El diálogo debe ir en un portal fuera de #root (todos los de la app ya lo hacen).

const ENFOCABLES = [
    'a[href]', 'button:not([disabled])', 'input:not([disabled])', 'select:not([disabled])',
    'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])',
].join(',');

const enfocables = (nodo) => [...nodo.querySelectorAll(ENFOCABLES)]
    .filter((el) => !el.closest('[aria-hidden="true"], [inert]'));

export const useDialogo = (ref, { abierto = true, onClose }) => {
    // La función más reciente sin volver a ejecutar el efecto en cada render
    const cerrar = useRef(onClose);
    useEffect(() => { cerrar.current = onClose; });

    useEffect(() => {
        const nodo = ref.current;
        if (!abierto || !nodo) return;

        const previo = document.activeElement;
        const fondo = document.getElementById('root');
        const scrollAnterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        if (fondo && !fondo.contains(nodo)) fondo.inert = true;

        // Foco inicial: se respeta un autoFocus que ya esté dentro
        if (!nodo.contains(document.activeElement)) (enfocables(nodo)[0] ?? nodo).focus();

        const alPulsar = (e) => {
            if (e.key === 'Escape') {
                cerrar.current?.();
                return;
            }
            if (e.key !== 'Tab') return;

            const lista = enfocables(nodo);
            if (!lista.length) { e.preventDefault(); return; }
            const [primero, ultimo] = [lista[0], lista.at(-1)];
            const fuera = !nodo.contains(document.activeElement);

            if (e.shiftKey && (fuera || document.activeElement === primero)) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && (fuera || document.activeElement === ultimo)) {
                e.preventDefault();
                primero.focus();
            }
        };
        document.addEventListener('keydown', alPulsar);

        return () => {
            document.removeEventListener('keydown', alPulsar);
            document.body.style.overflow = scrollAnterior;
            if (fondo) fondo.inert = false;
            if (previo instanceof HTMLElement && document.contains(previo)) previo.focus();
        };
    }, [abierto, ref]);
};

export default useDialogo;
