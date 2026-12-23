// Única fuente de la forma de un enlace corto. Antes se construía a mano en siete sitios
// (`${VITE_BACKEND_URL}/${customUrl || shortUrlId}`): cambiar el dominio o la regla
// del alias obligaba a encontrarlos todos.

const BASE = import.meta.env.VITE_BACKEND_URL ?? '';

// El alias manda sobre el código generado: es el que el usuario eligió compartir
export const codigoDe = (url) => url?.customUrl || url?.shortUrlId || '';

// Acepta un enlace (objeto de la API) o directamente un código
export const enlaceCortoDe = (urlOCodigo) => {
    const codigo = typeof urlOCodigo === 'string' ? urlOCodigo : codigoDe(urlOCodigo);
    return codigo ? `${BASE}/${codigo}` : '';
};

// Dominio que se muestra delante de cada enlace corto (sin https://)
export const DOMINIO_CORTO = BASE.replace(/^https?:\/\//, '');
