import express from 'express';
import { requireAuth } from '../../src/modules/identity/index.js';
import { agregarUrl, obtenerUrl, actualizarUrl, eliminarUrl, pagination } from '../../controllers/urlController.js';
import asyncHandler from '../../src/shared/middleware/asyncHandler.js';
import validate from '../../src/shared/middleware/validate.js';
import { crearUrlSchema, actualizarUrlSchema, idParamsSchema, listarUrlsSchema } from '../validators/urlSchemas.js';

const router = express.Router();

router.use(requireAuth);

router
    .route('/')
    .post(validate(crearUrlSchema), asyncHandler(agregarUrl))
    .get(validate(listarUrlsSchema), asyncHandler(pagination))

router
    .route('/:id')
    .get(validate(idParamsSchema), asyncHandler(obtenerUrl))
    .put(validate(actualizarUrlSchema), asyncHandler(actualizarUrl))
    .delete(validate(idParamsSchema), asyncHandler(eliminarUrl))

export default router;
