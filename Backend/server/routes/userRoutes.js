import express from 'express';
import { registrar, obtenerPerfil, confirmar, autenticar, olvidePassword, comprobarToken, nuevoPassword } from '../../controllers/userController.js';
import CheckAuth from '../../middlewares/authMiddleware.js';
import { authLimiter, registroLimiter } from '../../middlewares/rateLimiters.js';


const router = express.Router();

//Area Publica
router.post('', registroLimiter, registrar);
router.get('/confirmar/:token', confirmar);
router.post('/login', authLimiter, autenticar);
router.post('/olvide-password', authLimiter, olvidePassword);

router.route('/olvide-password/:token').get(comprobarToken).post(authLimiter, nuevoPassword);

//Area Privada
router.get('/perfil', CheckAuth, obtenerPerfil);

export default router;

