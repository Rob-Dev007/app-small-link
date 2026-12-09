// Escapa los caracteres especiales para usar texto del usuario dentro de un $regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default escapeRegex;
