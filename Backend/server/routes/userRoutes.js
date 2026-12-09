import express from 'express';
import { registrar, obtenerPerfil, confirmar, autenticar, olvidePassword, comprobarToken, nuevoPassword } from '../../controllers/userController.js';
import CheckAuth from '../../middlewares/authMiddleware.js';
import { authLimiter, registroLimiter } from '../../src/shared/middleware/rateLimiters.js';
import asyncHandler from '../../src/shared/middleware/asyncHandler.js';
import validate from '../../src/shared/middleware/validate.js';
import { registroSchema, loginSchema, olvidePasswordSchema, tokenParamsSchema, nuevoPasswordSchema } from '../validators/userSchemas.js';

const router = express.Router();

//Area Publica
router.post('', registroLimiter, validate(registroSchema), asyncHandler(registrar));
router.get('/confirmar/:token', validate(tokenParamsSchema), asyncHandler(confirmar));
router.post('/login', authLimiter, validate(loginSchema), asyncHandler(autenticar));
router.post('/olvide-password', authLimiter, validate(olvidePasswordSchema), asyncHandler(olvidePassword));

router.route('/olvide-password/:token')
    .get(validate(tokenParamsSchema), asyncHandler(comprobarToken))
    .post(authLimiter, validate(nuevoPasswordSchema), asyncHandler(nuevoPassword));

//Area Privada
router.get('/perfil', CheckAuth, obtenerPerfil);

export default router;
