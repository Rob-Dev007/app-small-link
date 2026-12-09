import express from "express";
import * as controller from "./links.controller.js";
import { publicShortenLimiter } from "../../shared/middleware/rateLimiters.js";
import asyncHandler from "../../shared/middleware/asyncHandler.js";
import validate from "../../shared/middleware/validate.js";
import { publicShortenSchema } from "./links.schemas.js";

const router = express.Router();

// Ruta pública para usuarios no autenticados
router.post('/shorten', publicShortenLimiter, validate(publicShortenSchema), asyncHandler(controller.crearPublica));

export default router;
