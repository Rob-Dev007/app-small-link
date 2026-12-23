import express from 'express';
import * as controller from './identity.controller.js';
import requireAuth from './auth.middleware.js';
import { authLimiter, loginLimiter, registroLimiter } from '../../shared/middleware/rateLimiters.js';
import asyncHandler from '../../shared/middleware/asyncHandler.js';
import validate from '../../shared/middleware/validate.js';
import {
    registroSchema, loginSchema, olvidePasswordSchema, tokenParamsSchema, nuevoPasswordSchema,
    actualizarPerfilSchema, cambiarPasswordSchema,
} from './identity.schemas.js';

const router = express.Router();

//Area Publica
router.post('/', registroLimiter, validate(registroSchema), asyncHandler(controller.registrar));
router.get('/confirmar/:token', validate(tokenParamsSchema), asyncHandler(controller.confirmar));
router.post('/login', loginLimiter, validate(loginSchema), asyncHandler(controller.autenticar));
router.post('/olvide-password', authLimiter, validate(olvidePasswordSchema), asyncHandler(controller.olvidePassword));

router.route('/olvide-password/:token')
    .get(authLimiter, validate(tokenParamsSchema), asyncHandler(controller.comprobarToken))
    .post(authLimiter, validate(nuevoPasswordSchema), asyncHandler(controller.nuevoPassword));

//Area Privada
router.route('/perfil')
    .get(requireAuth, controller.obtenerPerfil)
    .put(requireAuth, validate(actualizarPerfilSchema), asyncHandler(controller.actualizarPerfil));

// Limitado como el login: comprobar la contraseña actual no debe permitir fuerza bruta
router.put('/password', requireAuth, authLimiter, validate(cambiarPasswordSchema), asyncHandler(controller.cambiarPassword));

export default router;
