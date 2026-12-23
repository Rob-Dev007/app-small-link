import AppError from '../../shared/errors/AppError.js';
import * as usuarios from './user.repository.js';
import { generarToken, hashToken } from './generarToken.js';
import { generarJWT, verificarJWT } from './jwt.js';
import { publicar } from '../../shared/events/eventBus.js';
import { EVENTOS } from '../../shared/events/eventos.js';

// Reglas de negocio de identidad. No sabe nada de Express (req/res):
// recibe datos, devuelve datos o lanza AppError.
// No envía emails: publica eventos y el módulo notifications reacciona.

const UNA_HORA_MS = 60 * 60 * 1000;

// Mismo mensaje si el correo no existe o la contraseña es incorrecta:
// así el login no revela qué correos están registrados.
const CREDENCIALES_INCORRECTAS = 'Correo o contraseña incorrectos';
const SESION_NO_VALIDA = 'Tu sesión no es válida o ha caducado. Inicia sesión de nuevo.';

export const registrar = async ({ nombres, apellidos, correo, password }) => {
    if (await usuarios.buscarPorCorreo(correo)) {
        throw new AppError(409, 'Ya existe una cuenta con ese correo');
    }

    const token = generarToken();
    await usuarios.crear({ nombres, apellidos, correo, password, tokenConfirmacion: hashToken(token) });

    // El token en claro solo viaja en el email; en la base de datos queda su hash
    publicar(EVENTOS.USUARIO_REGISTRADO, { nombres, apellidos, correo, token });
};

export const confirmar = async (token) => {
    const user = await usuarios.buscarPorTokenConfirmacion(hashToken(token));
    if (!user) {
        throw new AppError(400, 'El enlace de confirmación no es válido o ya se usó');
    }

    user.tokenConfirmacion = null;
    user.confirmado = true;
    await usuarios.guardar(user);
};

export const autenticar = async ({ correo, password }) => {
    const user = await usuarios.buscarPorCorreo(correo);

    if (!user) {
        await usuarios.simularComprobacion(password); // mismo tiempo de respuesta que con un correo real
        throw new AppError(401, CREDENCIALES_INCORRECTAS);
    }
    if (!(await user.comprobarPassword(password))) {
        throw new AppError(401, CREDENCIALES_INCORRECTAS);
    }
    // Solo se dice tras comprobar la contraseña: no sirve para averiguar cuentas
    if (!user.confirmado) {
        throw new AppError(403, 'Tu cuenta no ha sido confirmada');
    }

    return {
        _id: user._id,
        nombres: user.nombres,
        apellidos: user.apellidos,
        // Para que el panel muestre el correo sin esperar a recargar el perfil
        correo: user.correo,
        token: generarJWT(user),
    };
};

// Responde igual exista o no la cuenta (el controlador da siempre el mismo mensaje)
export const olvidePassword = async (correo) => {
    const user = await usuarios.buscarPorCorreo(correo);
    if (!user) return;

    const token = generarToken();
    user.tokenRecuperacion = hashToken(token);
    user.recuperacionExpira = new Date(Date.now() + UNA_HORA_MS);
    await usuarios.guardar(user);

    publicar(EVENTOS.RECUPERACION_SOLICITADA, {
        nombres: user.nombres,
        apellidos: user.apellidos,
        correo: user.correo,
        token,
    });
};

const usuarioConTokenRecuperacion = async (token) => {
    const user = await usuarios.buscarPorTokenRecuperacion(hashToken(token));
    if (!user) {
        throw new AppError(400, 'El enlace no es válido o ha caducado. Pide uno nuevo.');
    }
    return user;
};

export const comprobarToken = async (token) => {
    await usuarioConTokenRecuperacion(token);
};

export const nuevoPassword = async (token, password) => {
    const user = await usuarioConTokenRecuperacion(token);

    user.tokenRecuperacion = null;
    user.recuperacionExpira = null;
    user.password = password;
    user.tokenVersion += 1; // cierra las sesiones abiertas con la contraseña anterior
    // Abrir el enlace del email demuestra que el correo es suyo
    user.confirmado = true;
    user.tokenConfirmacion = null;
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

// Cierra las demás sesiones y devuelve un JWT nuevo para la sesión actual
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
    user.tokenVersion += 1;
    await usuarios.guardar(user);

    return { token: generarJWT(user) };
};

// Devuelve el perfil público del dueño del JWT, o lanza AppError 401
export const usuarioDesdeJWT = async (token) => {
    let decoded;
    try {
        decoded = verificarJWT(token);
    } catch {
        throw new AppError(401, SESION_NO_VALIDA);
    }

    const user = await usuarios.buscarPerfilPorId(decoded.id);
    // Un JWT anterior al último cambio de contraseña ya no vale
    if (!user || (user.tokenVersion ?? 0) !== (decoded.v ?? 0)) {
        throw new AppError(401, SESION_NO_VALIDA);
    }

    const { tokenVersion: _version, ...perfil } = user;
    return perfil;
};
