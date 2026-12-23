import User, { SIN_MAYUSCULAS, simularComprobacion } from './user.model.js';

// Único archivo del módulo que habla con Mongoose.
// El resto del módulo trabaja con estas funciones.

export const buscarPorCorreo = (correo) => User.findOne({ correo }).collation(SIN_MAYUSCULAS);

export const buscarPorTokenConfirmacion = (hash) => User.findOne({ tokenConfirmacion: hash });

// Solo si el enlace de recuperación no ha caducado
export const buscarPorTokenRecuperacion = (hash, ahora = new Date()) =>
    User.findOne({ tokenRecuperacion: hash, recuperacionExpira: { $gt: ahora } });

// Datos públicos del usuario (objeto plano) y la versión de sesión para validar el JWT
export const buscarPerfilPorId = (id) =>
    User.findById(id).select('nombres apellidos correo tokenVersion').lean();

// Usuario completo (con el hash de la contraseña), para comprobarla antes de cambiarla
export const buscarPorId = (id) => User.findById(id);

export const crear = (datos) => User.create(datos);

export const guardar = (user) => user.save();

export { simularComprobacion };
