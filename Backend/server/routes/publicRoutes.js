import express from "express";
import { createPublicUrl } from "../../controllers/urlController.js";
import { publicShortenLimiter } from "../../middlewares/rateLimiters.js";

const router = express.Router();

// Ruta pública para usuarios no autenticados
router.post('/shorten', publicShortenLimiter, createPublicUrl);

export default router;