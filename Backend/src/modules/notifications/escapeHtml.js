// Evita que datos del usuario (p. ej. su nombre) inyecten HTML en los emails
const escapeHtml = (texto = '') =>
    String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

export default escapeHtml;
