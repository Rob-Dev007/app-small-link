import AppError from '../../shared/errors/AppError.js';
import { usuarioDesdeJWT } from './identity.service.js';

// Exige un JWT válido y deja el usuario en req.user
const requireAuth = async (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer')) {
        return next(new AppError(400, 'Token no válido o corrupto'));
    }

    try {
        req.user = await usuarioDesdeJWT(header.split(' ')[1]);
        next();
    } catch (error) {
        next(error);
    }
};

export default requireAuth;
