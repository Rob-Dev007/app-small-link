import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import { api } from './helpers.js';
import { MongoRateLimitStore } from '../src/shared/middleware/mongoRateLimitStore.js';

// Archivo propio: los contadores del límite viven en memoria durante todo el archivo
describe('Límite de peticiones', () => {
    beforeAll(() => { process.env.RATE_LIMIT = 'on'; });
    afterAll(() => { delete process.env.RATE_LIMIT; });

    it('bloquea el intento 11 de login con 429', async () => {
        const body = { correo: 'nadie@test.com', password: 'x' };
        // Solo cuentan los intentos fallidos
        for (let i = 0; i < 10; i++) {
            expect((await api().post('/api/user/login').send(body)).status).toBe(401);
        }
        const bloqueado = await api().post('/api/user/login').send(body);
        expect(bloqueado.status).toBe(429);
        expect(bloqueado.body.msg).toMatch(/Demasiados intentos/);
    });

    it('bloquea el enlace público 21 con 429', async () => {
        for (let i = 0; i < 20; i++) {
            expect((await api().post('/api/public/shorten').send({ urlDestino: 'https://a.com' })).status).toBe(201);
        }
        expect((await api().post('/api/public/shorten').send({ urlDestino: 'https://a.com' })).status).toBe(429);
    });

    it('los contadores se guardan en MongoDB, sin la IP en claro', async () => {
        const contadores = mongoose.connection.collection('limites_peticiones');
        const login = await contadores.findOne({ _id: /^login:/ });
        expect(login.hits).toBe(11);
        expect(login.expiresAt.getTime()).toBeGreaterThan(Date.now());
        // Solo una huella HMAC: ni la IPv4 ni la IPv6 de la petición aparecen
        expect(login._id).toMatch(/^login:[A-Za-z0-9_-]{43}$/);
        expect(login._id).not.toMatch(/127\.0\.0\.1|::1/);
    });

    it('otra instancia del almacén (como tras un despliegue) sigue contando desde donde iba', async () => {
        const antes = new MongoRateLimitStore('reinicio');
        antes.init({ windowMs: 60000 });
        await antes.increment('203.0.113.7');
        await antes.increment('203.0.113.7');

        const despues = new MongoRateLimitStore('reinicio');
        despues.init({ windowMs: 60000 });
        expect((await despues.increment('203.0.113.7')).totalHits).toBe(3);
    });

    it('al caducar la ventana el contador vuelve a empezar', async () => {
        const store = new MongoRateLimitStore('prueba');
        store.init({ windowMs: 50 });
        expect((await store.increment('ip')).totalHits).toBe(1);
        expect((await store.increment('ip')).totalHits).toBe(2);
        await new Promise((r) => setTimeout(r, 80));
        expect((await store.increment('ip')).totalHits).toBe(1);
    });

    it('cuenta bien las peticiones simultáneas y descuenta las que salen bien', async () => {
        const store = new MongoRateLimitStore('concurrente');
        store.init({ windowMs: 60000 });
        const resultados = await Promise.all(Array.from({ length: 10 }, () => store.increment('ip')));
        expect(resultados.map((r) => r.totalHits).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

        await store.decrement('ip');
        expect((await store.increment('ip')).totalHits).toBe(10);
        await store.resetKey('ip');
        expect((await store.increment('ip')).totalHits).toBe(1);
    });
});
