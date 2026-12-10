// Convierte cualquier texto en un alias válido para el backend
// (solo letras, números, punto, guion y guion bajo; máximo 50 caracteres).
//   "Chat GPT mejora UX-UI(editado)" -> "Chat-GPT-mejora-UX-UI-editado"
//   "Promoción de año"               -> "Promocion-de-ano"

// Mientras se escribe: no quita el guion final, para poder seguir escribiendo
export const normalizarAlias = (texto) =>
    texto
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')    // quita tildes: ó -> o, ñ -> n
        .replace(/[^A-Za-z0-9._-]+/g, '-')  // espacios y símbolos -> guion
        .replace(/-{2,}/g, '-')             // sin guiones repetidos
        .replace(/^-+/, '')                 // sin guion al principio
        .slice(0, 50);

// Al enviar: además quita guiones y puntos sueltos al final
export const aliasFinal = (texto) => normalizarAlias(texto).replace(/[-.]+$/, '');
