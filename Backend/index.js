import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './src/shared/db/connect.js';
import { createApp } from './src/app.js';
import { esperarPendientes } from './src/shared/events/eventBus.js';

dotenv.config();

//Conectar base de datos
connectDB();

const app = createApp();

const PORT = process.env.PORT || 4000;

const server = app.listen(PORT, () =>{
    console.log(`Conección exitosa en el puerto ${PORT}`)
});

// Apagado ordenado (Render envía SIGTERM al redesplegar): deja de aceptar peticiones,
// termina los eventos en curso (p. ej. guardar clics) y cierra la base de datos.
const apagar = (senal) => {
    console.log(`${senal} recibido, cerrando...`);
    server.close(async () => {
        try {
            await esperarPendientes();
            await mongoose.disconnect();
            process.exit(0);
        } catch (error) {
            console.error('Error al cerrar:', error.message);
            process.exit(1);
        }
    });
    // Si algo se queda colgado, salir igualmente
    setTimeout(() => process.exit(1), 10000).unref();
};

process.on('SIGTERM', () => apagar('SIGTERM'));
process.on('SIGINT', () => apagar('SIGINT'));
