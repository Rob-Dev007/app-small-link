import { createHmac } from 'node:crypto';
import mongoose from 'mongoose';

// Almacén de express-rate-limit en MongoDB (patrón Adapter: implementa la interfaz Store
// de la librería sobre nuestra base de datos, sin añadir dependencias).
//
// Con el almacén en memoria por defecto, los contadores se borran en cada despliegue o
// reinicio de Render: un atacante solo tenía que esperar al siguiente para seguir probando.
//
// Un documento por cliente y limitador: { _id: 'prefijo:huella', hits, expiresAt }.
// Un índice TTL borra los documentos caducados.

// La IP es un dato personal y el proyecto no la guarda en ningún sitio: aquí se guarda
// una huella (HMAC con el secreto del servidor). Sirve para contar, pero no se puede
// revertir: con un hash simple bastaría probar los 4.000 millones de IPv4.
const huella = (clave) =>
    createHmac('sha256', process.env.JWT_SECRET).update(clave).digest('base64url');

const coleccion = () => mongoose.connection.collection('limites_peticiones');

let indiceCreado;
const asegurarIndice = () => {
    // Las bases de datos sin conexión rechazan la operación: se reintenta en la próxima petición
    indiceCreado ??= coleccion()
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
        .catch((error) => { indiceCreado = undefined; throw error; });
    return indiceCreado;
};

export class MongoRateLimitStore {
    // Cada limitador usa su prefijo: comparten colección pero no contadores
    constructor(prefijo) {
        this.prefix = `${prefijo}:`;
        this.localKeys = false;
    }

    id(clave) {
        return this.prefix + huella(clave);
    }

    init(opciones) {
        this.windowMs = opciones.windowMs;
    }

    async increment(clave) {
        await asegurarIndice();
        const ahora = new Date();
        const caducado = { $or: [{ $not: ['$expiresAt'] }, { $lte: ['$expiresAt', ahora] }] };

        // Una sola operación atómica: si la ventana caducó empieza de cero, si no suma 1.
        // Dos peticiones simultáneas nunca leen el mismo contador.
        const doc = await coleccion().findOneAndUpdate(
            { _id: this.id(clave) },
            [{
                $set: {
                    hits: { $cond: [caducado, 1, { $add: ['$hits', 1] }] },
                    expiresAt: { $cond: [caducado, new Date(ahora.getTime() + this.windowMs), '$expiresAt'] },
                },
            }],
            { upsert: true, returnDocument: 'after' },
        );

        return { totalHits: doc.hits, resetTime: doc.expiresAt };
    }

    // skipSuccessfulRequests: la petición que salió bien deja de contar
    async decrement(clave) {
        await coleccion().updateOne({ _id: this.id(clave), hits: { $gt: 0 } }, { $inc: { hits: -1 } });
    }

    async resetKey(clave) {
        await coleccion().deleteOne({ _id: this.id(clave) });
    }
}
