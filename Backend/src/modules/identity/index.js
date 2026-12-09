// API pública del módulo identity.
// Otros módulos solo pueden importar desde aquí, nunca archivos internos.
export { default as identityRouter } from './identity.routes.js';
export { default as requireAuth } from './auth.middleware.js';
