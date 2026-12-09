import express from "express";
import { createPublicUrl } from "../../controllers/urlController.js";
import { publicShortenLimiter } from "../../src/shared/middleware/rateLimiters.js";
import asyncHandler from "../../src/shared/middleware/asyncHandler.js";
import validate from "../../src/shared/middleware/validate.js";
import { publicShortenSchema } from "../validators/urlSchemas.js";

const router = express.Router();

// Ruta pública para usuarios no autenticados
router.post('/shorten', publicShortenLimiter, validate(publicShortenSchema), asyncHandler(createPublicUrl));

export default router;
