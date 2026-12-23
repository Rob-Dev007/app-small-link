import 'dotenv/config'; // antes que cualquier otro import que lea process.env
import mongoose from 'mongoose';
import { validarEntorno } from './src/config/env.js';
import connectDB from './src/shared/db/connect.js';
import { createApp } from './src/app.js';
import { esperarPendientes } from './src/shared/events/eventBus.js';

let server;
let cerrando = false;

// Apagado ordenado (Render envía SIGTERM al redesplegar): deja de aceptar peticiones,
// termina los eventos en curso (p. ej. guardar clics) y cierra la base de datos.
const apagar = (motivo, codigo = 0) => {
    // Varias señales o errores seguidos no deben cerrar el servidor dos veces
    if (cerrando) return;
    cerrando = true;
    console.log(`${motivo}: cerrando...`);
    // Si algo se queda colgado, salir igualmente
    setTimeout(() => process.exit(1), 10000).unref();

    const cerrar = async () => {
        try {
            await esperarPendientes();
            await mongoose.disconnect();
            process.exit(codigo);
        } catch (error) {
            console.error('Error al cerrar:', error);
            process.exit(1);
        }
    };
    if (server) server.close(cerrar); else cerrar();
};

process.on('SIGTERM', () => apagar('SIGTERM'));
process.on('SIGINT', () => apagar('SIGINT'));

// Un error que nadie capturó deja el proceso en un estado desconocido:
// se registra con su traza y se reinicia (Render vuelve a levantarlo).
process.on('unhandledRejection', (error) => {
    console.error('Promesa rechazada sin capturar:', error);
    apagar('unhandledRejection', 1);
});
process.on('uncaughtException', (error) => {
    console.error('Excepción sin capturar:', error);
    apagar('uncaughtException', 1);
});

const arrancar = async () => {
    const { avisos, puerto } = validarEntorno();
    avisos.forEach((aviso) => console.warn(`Aviso: ${aviso}`));

    // Primero la base de datos: no se aceptan peticiones que no se podrían atender
    await connectDB();

    server = createApp().listen(puerto, () => {
        console.log(`Servidor escuchando en el puerto ${puerto}`);
    });
};

arrancar().catch((error) => {
    console.error('No se pudo arrancar el servidor:', error.message);
    process.exit(1);
});
