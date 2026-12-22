import User from './user.model.js';

// Único archivo del módulo que habla con Mongoose.
// El resto del módulo trabaja con estas funciones.

export const buscarPorCorreo = (correo) => User.findOne({ correo });

export const buscarPorToken = (token) => User.findOne({ token });

// Datos públicos del usuario: sin contraseña, token ni estado de confirmación
export const buscarPerfilPorId = (id) => User.findById(id).select('-password -token -confirmado');

// Usuario completo (con el hash de la contraseña), para comprobarla antes de cambiarla
export const buscarPorId = (id) => User.findById(id);

export const crear = (datos) => User.create(datos);

export const guardar = (user) => user.save();
