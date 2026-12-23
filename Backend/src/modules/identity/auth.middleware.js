import AppError from '../../shared/errors/AppError.js';
import { usuarioDesdeJWT } from './identity.service.js';

// Exige un JWT válido y deja el perfil del usuario en req.user.
// 401 = no autenticado (sin token, token inválido o caducado).
const requireAuth = async (req, res, next) => {
    const [, token] = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '') ?? [];

    if (!token) {
        return next(new AppError(401, 'Inicia sesión para continuar'));
    }

    try {
        req.user = await usuarioDesdeJWT(token);
        next();
    } catch (error) {
        next(error);
    }
};

export default requireAuth;
