import express from 'express';
import { requireAuth } from '../identity/index.js';
import asyncHandler from '../../shared/middleware/asyncHandler.js';
import validate from '../../shared/middleware/validate.js';
import { estadisticasEnlaceSchema } from './analytics.schemas.js';
import { estadisticasDeEnlace } from './analytics.service.js';

const router = express.Router();

router.use(requireAuth);

router.get('/enlaces/:id', validate(estadisticasEnlaceSchema), asyncHandler(async (req, res) => {
    res.json(await estadisticasDeEnlace({
        linkId: req.params.id,
        ownerId: req.user._id,
        dias: req.query.dias,
        zonaHoraria: req.query.tz,
    }));
}));

export default router;
