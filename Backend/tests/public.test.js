import { describe, it, expect } from 'vitest';
import Url from '../src/modules/links/url.model.js';
import Visita from '../src/modules/analytics/visita.model.js';
import { esperarPendientes } from '../src/shared/events/eventBus.js';
import { api } from './helpers.js';

describe('Acortador público', () => {
    it('crea un enlace que caduca en 24 horas', async () => {
        const res = await api().post('/api/public/shorten').send({ urlDestino: 'https://example.com' });

        expect(res.status).toBe(201);
        const url = await Url.findOne({ shortUrlId: res.body.shortUrl });
        const horas = (url.expiresAt - Date.now()) / 36e5;
        expect(horas).toBeGreaterThan(23.9);
        expect(url.isPublic).toBe(true);
    });

    it('rechaza una url inválida', async () => {
        const res = await api().post('/api/public/shorten').send({ urlDestino: 'ftp://example.com' });
        expect(res.status).toBe(400);
    });
});

describe('Redirección', () => {
    it('redirige por código corto y cuenta el clic', async () => {
        const url = await Url.create({ urlDestino: 'https://example.com/destino' });

        const res = await api().get(`/${url.shortUrlId}`);

        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('https://example.com/destino');

        // El clic se cuenta en segundo plano (evento LINK_VISITADO)
        await esperarPendientes();
        expect((await Url.findById(url._id)).clicks).toBe(1);
    });

    it('registra la visita en analytics guardando solo el dominio de origen', async () => {
        const { _id } = await Url.create({ urlDestino: 'https://example.com', userId: null });

        await api().get(`/${(await Url.findById(_id)).shortUrlId}`)
            .set('Referer', 'https://twitter.com/usuario/status/123?utm=x');
        await esperarPendientes();

        const visitas = await Visita.find({ linkId: _id });
        expect(visitas).toHaveLength(1);
        expect(visitas[0].referer).toBe('twitter.com');
        expect(visitas[0].ownerId).toBeNull();
    });

    it('un enlace caducado no suma clics ni visitas', async () => {
        const caducado = await Url.create({ urlDestino: 'https://example.com', expiresAt: new Date(Date.now() - 1000) });

        expect((await api().get(`/${caducado.shortUrlId}`)).status).toBe(410);
        await esperarPendientes();

        expect((await Url.findById(caducado._id)).clicks).toBe(0);
        expect(await Visita.countDocuments({ linkId: caducado._id })).toBe(0);
    });

    it('redirige por alias', async () => {
        await Url.create({ urlDestino: 'https://example.com/alias', customUrl: 'mi-alias' });
        const res = await api().get('/mi-alias');
        expect(res.headers.location).toBe('https://example.com/alias');
    });

    it('responde 404 si el enlace no existe y 410 si caducó', async () => {
        expect((await api().get('/no-existe')).status).toBe(404);

        const caducado = await Url.create({ urlDestino: 'https://example.com', expiresAt: new Date(Date.now() - 1000) });
        expect((await api().get(`/${caducado.shortUrlId}`)).status).toBe(410);
    });
});

describe('Seguridad y errores', () => {
    it('envía cabeceras de seguridad (helmet)', async () => {
        const res = await api().get('/no-existe');
        expect(res.headers['x-content-type-options']).toBe('nosniff');
        expect(res.headers['x-powered-by']).toBeUndefined();
    });

    it('rechaza orígenes no permitidos por CORS con JSON', async () => {
        const res = await api().get('/api/urls').set('Origin', 'https://malicioso.com');
        expect(res.status).toBe(403);
        expect(res.body.msg).toBe('No permitido por CORS');
    });

    it('permite el origen del frontend', async () => {
        const res = await api().options('/api/urls').set('Origin', 'http://localhost:5173')
            .set('Access-Control-Request-Method', 'GET');
        expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    });

    it('responde 400 con JSON mal formado', async () => {
        const res = await api().post('/api/user/login').set('Content-Type', 'application/json').send('{"correo":');
        expect(res.status).toBe(400);
        expect(res.body.msg).toEqual(expect.any(String));
    });

    it('responde 404 en JSON para rutas de API que no existen', async () => {
        const res = await api().post('/api/no-existe');
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ msg: 'Ruta no encontrada' });
    });
});
