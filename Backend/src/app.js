import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import { identityRouter } from './modules/identity/index.js';
import { linksRouter, publicLinksRouter, iniciarLinks } from './modules/links/index.js';
import { iniciarNotifications } from './modules/notifications/index.js';
import { iniciarAnalytics, analyticsRouter } from './modules/analytics/index.js';
import { redirectRouter } from './modules/redirect/index.js';
import AppError from './shared/errors/AppError.js';
import { notFound, errorHandler } from './shared/middleware/errorHandler.js';

// Crea la app de Express sin conectarse a la base de datos ni abrir un puerto,
// para poder usarla tanto en el servidor (index.js) como en los tests.
export const createApp = () => {
    // Suscripciones a eventos entre módulos (idempotentes)
    iniciarLinks();
    iniciarNotifications();
    iniciarAnalytics();

    const app = express();

    // Render pone un proxy delante: sin esto, el límite de peticiones vería la IP del proxy y no la del usuario
    app.set('trust proxy', 1);

    // Cabeceras de seguridad HTTP
    app.use(helmet());

    app.use(express.json({ limit: '10kb' }));

    const dominiosPermitidos = [process.env.URL_FRONTEND];

    const corsOptions = {
        origin: function(origin, callback){
            if(!origin || dominiosPermitidos.indexOf(origin) !== -1){
                //El origen del request esta permitido
                callback(null, true)
            }else{
                callback(new AppError(403, 'No permitido por CORS'));
            }
        },
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    };

    // Para que Render (o cualquier monitor) sepa si el servidor puede atender peticiones.
    // Va antes de la redirección, que capturaría /health como si fuera un código corto.
    app.get('/health', (req, res) => {
        const baseDeDatos = mongoose.connection.readyState === 1;
        res.status(baseDeDatos ? 200 : 503).json({ estado: baseDeDatos ? 'ok' : 'sin base de datos' });
    });

    // CORS solo en la API: la redirección la abre el navegador directamente, sin fetch
    app.use('/api', cors(corsOptions));
    app.use('/api/user', identityRouter);
    app.use('/api/urls', linksRouter);
    app.use('/api/estadisticas', analyticsRouter);

    //Rutas públicas para las url generadas sin login
    app.use('/api/public', publicLinksRouter);

    // Debe ir después de las rutas /api: captura GET /:codigo
    app.use(redirectRouter);

    app.use(notFound);
    app.use(errorHandler);

    return app;
};
