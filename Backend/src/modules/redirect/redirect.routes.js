import express from 'express';
import { z } from 'zod';
import * as controller from './redirect.controller.js';
import asyncHandler from '../../shared/middleware/asyncHandler.js';
import validate from '../../shared/middleware/validate.js';

const router = express.Router();

const codigoSchema = {
    params: z.object({
        codigo: z.string().max(100, { error: 'No existe url disponible' }),
    }),
};

router.get('/:codigo', validate(codigoSchema), asyncHandler(controller.redirigir));

export default router;
