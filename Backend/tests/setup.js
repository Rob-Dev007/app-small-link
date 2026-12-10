// Cada archivo de tests usa su propia MongoDB en memoria: nunca toca Atlas.
import { beforeAll, afterAll, afterEach } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import User from '../src/modules/identity/user.model.js';
import Url from '../src/modules/links/url.model.js';
import Visita from '../src/modules/analytics/visita.model.js';
import { esperarPendientes } from '../src/shared/events/eventBus.js';

let mongo;

beforeAll(async () => {
    // Margen amplio: justo tras instalar dependencias, mongod puede tardar en arrancar
    mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
    await mongoose.connect(mongo.getUri());
    // Crear los índices únicos (correo, alias) antes de probar duplicados
    await Promise.all([User.init(), Url.init(), Visita.init()]);
});

afterEach(async () => {
    // Que ningún evento en segundo plano escriba en el siguiente test
    await esperarPendientes();
    await Promise.all([User.deleteMany({}), Url.deleteMany({}), Visita.deleteMany({})]);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
});
