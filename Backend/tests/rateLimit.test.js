import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { api } from './helpers.js';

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
});
