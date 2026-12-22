import AppError from '../../shared/errors/AppError.js';
import * as usuarios from './user.repository.js';
import generarToken from './generarToken.js';
import { generarJWT, verificarJWT } from './jwt.js';
import { publicar } from '../../shared/events/eventBus.js';
import { EVENTOS } from '../../shared/events/eventos.js';

// Reglas de negocio de identidad. No sabe nada de Express (req/res):
// recibe datos, devuelve datos o lanza AppError.
// No envía emails: publica eventos y el módulo notifications reacciona.

export const registrar = async ({ nombres, apellidos, correo, password }) => {
    if (await usuarios.buscarPorCorreo(correo)) {
        throw new AppError(404, 'Usuario ya registrado');
    }

    const user = await usuarios.crear({ nombres, apellidos, correo, password });

    publicar(EVENTOS.USUARIO_REGISTRADO, { nombres, apellidos, correo, token: user.token });
};

export const confirmar = async (token) => {
    const user = await usuarios.buscarPorToken(token);
    if (!user) {
        throw new AppError(400, 'Token no valido');
    }

    user.token = null;
    user.confirmado = true;
    await usuarios.guardar(user);
};

export const autenticar = async ({ correo, password }) => {
    const user = await usuarios.buscarPorCorreo(correo);

    if (!user) {
        throw new AppError(400, 'Usuario no existe');
    }
    if (!user.confirmado) {
        throw new AppError(400, 'Tu cuenta no ha sido confirmada');
    }
    if (!(await user.comprobarPassword(password))) {
        throw new AppError(404, 'Password incorrecto');
    }

    return {
        _id: user._id,
        nombres: user.nombres,
        apellidos: user.apellidos,
        // Para que el panel muestre el correo sin esperar a recargar el perfil
        correo: user.correo,
        token: generarJWT(user.id),
    };
};

export const olvidePassword = async (correo) => {
    const user = await usuarios.buscarPorCorreo(correo);
    if (!user) {
        throw new AppError(404, 'Correo no válido');
    }

    user.token = generarToken();
    await usuarios.guardar(user);

    publicar(EVENTOS.RECUPERACION_SOLICITADA, {
        nombres: user.nombres,
        apellidos: user.apellidos,
        correo,
        token: user.token,
    });
};

export const comprobarToken = async (token) => {
    if (!(await usuarios.buscarPorToken(token))) {
        throw new AppError(404, 'Token no válido o inexistente');
    }
};

export const nuevoPassword = async (token, password) => {
    const user = await usuarios.buscarPorToken(token);
    if (!user) {
        throw new AppError(404, 'Token no válido o incorrecto');
    }

    user.token = null;
    user.password = password;
    await usuarios.guardar(user);
};

// Solo nombre y apellidos: cambiar el correo exigiría volver a confirmarlo
export const actualizarPerfil = async (userId, { nombres, apellidos }) => {
    const user = await usuarios.buscarPorId(userId);
    if (!user) {
        throw new AppError(404, 'Usuario no encontrado');
    }

    user.nombres = nombres;
    user.apellidos = apellidos;
    await usuarios.guardar(user);

    return { _id: user._id, nombres: user.nombres, apellidos: user.apellidos, correo: user.correo };
};

export const cambiarPassword = async (userId, { actual, nueva }) => {
    const user = await usuarios.buscarPorId(userId);
    if (!user) {
        throw new AppError(404, 'Usuario no encontrado');
    }
    if (!(await user.comprobarPassword(actual))) {
        throw new AppError(400, 'La contraseña actual no es correcta');
    }
    if (await user.comprobarPassword(nueva)) {
        throw new AppError(400, 'La nueva contraseña debe ser distinta de la actual');
    }

    user.password = nueva; // el modelo la hashea al guardar
    await usuarios.guardar(user);
};

// Devuelve el usuario dueño del JWT, o lanza AppError
export const usuarioDesdeJWT = async (token) => {
    let decoded;
    try {
        decoded = verificarJWT(token);
    } catch {
        throw new AppError(403, 'Token no identificado');
    }

    const user = await usuarios.buscarPerfilPorId(decoded.id);
    if (!user) {
        throw new AppError(401, 'Usuario no válido');
    }
    return user;
};
