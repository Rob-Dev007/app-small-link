export const REPO_URL = "https://github.com/Rob-Dev007/app-small-link";

// Dominio que se muestra delante de cada enlace corto (sin https://)
export const DOMINIO_CORTO = (import.meta.env.VITE_BACKEND_URL || "").replace(/^https?:\/\//, "");
