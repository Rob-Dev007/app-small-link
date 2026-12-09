import express from 'express';
import { requireAuth } from '../identity/index.js';
import * as controller from './links.controller.js';
import asyncHandler from '../../shared/middleware/asyncHandler.js';
import validate from '../../shared/middleware/validate.js';
import { crearUrlSchema, actualizarUrlSchema, idParamsSchema, listarUrlsSchema } from './links.schemas.js';

const router = express.Router();

router.use(requireAuth);

router
    .route('/')
    .post(validate(crearUrlSchema), asyncHandler(controller.crear))
    .get(validate(listarUrlsSchema), asyncHandler(controller.listar))

router
    .route('/:id')
    .get(validate(idParamsSchema), asyncHandler(controller.obtener))
    .put(validate(actualizarUrlSchema), asyncHandler(controller.actualizar))
    .delete(validate(idParamsSchema), asyncHandler(controller.eliminar))

export default router;
