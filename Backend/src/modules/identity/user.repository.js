import User, { SIN_MAYUSCULAS } from './user.model.js';

// Único archivo del módulo que habla con Mongoose.
// El resto del módulo trabaja con estas funciones.

export const buscarPorCorreo = (correo) => User.findOne({ correo }).collation(SIN_MAYUSCULAS);

// Los tokens de los emails son de un solo uso: se buscan y se anulan en una sola
// operación atómica, así dos peticiones simultáneas con el mismo enlace no pueden usarlo ambas.

export const consumirTokenConfirmacion = (hash) =>
    User.findOneAndUpdate(
        { tokenConfirmacion: hash },
        { $set: { tokenConfirmacion: null, confirmado: true } },
        { returnDocument: 'after' },
    );

// Solo si el enlace de recuperación no ha caducado
export const consumirTokenRecuperacion = (hash, ahora = new Date()) =>
    User.findOneAndUpdate(
        { tokenRecuperacion: hash, recuperacionExpira: { $gt: ahora } },
        { $set: { tokenRecuperacion: null, recuperacionExpira: null } },
        { returnDocument: 'after' },
    );

// Para comprobar el enlace al abrir la página, sin gastarlo
export const existeTokenRecuperacion = (hash, ahora = new Date()) =>
    User.exists({ tokenRecuperacion: hash, recuperacionExpira: { $gt: ahora } });

// Datos públicos del usuario (objeto plano) y la versión de sesión para validar el JWT
export const buscarPerfilPorId = (id) =>
    User.findById(id).select('nombres apellidos correo tokenVersion').lean();

// Usuario completo (con el hash de la contraseña), para comprobarla antes de cambiarla
export const buscarPorId = (id) => User.findById(id);

export const crear = (datos) => User.create(datos);

export const guardar = (user) => user.save();
