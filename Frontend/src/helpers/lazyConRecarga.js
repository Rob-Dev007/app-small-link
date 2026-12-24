import { lazy } from "react";

// lazy() que sobrevive a un despliegue.
// Cada build cambia el nombre de los archivos de las páginas (Dashboard-<hash>.js).
// Quien tenga la web abierta desde antes pide el archivo viejo, que ya no existe, y la
// importación falla. Se recarga la página una vez para obtener la versión nueva; si vuelve
// a fallar enseguida (sin red, por ejemplo), el error llega al ErrorBoundary.

const CLAVE = 'recarga-por-version';
const MARGEN_MS = 10000;

export const lazyConRecarga = (importar) => lazy(async () => {
    try {
        return await importar();
    } catch (error) {
        const ultima = Number(sessionStorage.getItem(CLAVE) || 0);
        if (Date.now() - ultima > MARGEN_MS) {
            sessionStorage.setItem(CLAVE, String(Date.now()));
            window.location.reload();
            return new Promise(() => {}); // la página se está recargando: no mostrar nada más
        }
        throw error;
    }
});

export default lazyConRecarga;
