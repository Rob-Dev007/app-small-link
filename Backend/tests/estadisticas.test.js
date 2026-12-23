import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import Visita from '../src/modules/analytics/visita.model.js';
import { esperarPendientes } from '../src/shared/events/eventBus.js';
import { api, usuarioConToken } from './helpers.js';
import { estadisticasDeEnlace } from '../src/modules/analytics/analytics.service.js';
import { RETENCION_DIAS } from '../src/modules/analytics/visita.model.js';

const UN_DIA_MS = 24 * 60 * 60 * 1000;

const crearEnlace = async (auth, body = { urlDestino: 'https://example.com' }) =>
    (await api().post('/api/urls').set(auth).send(body)).body;

const visitas = (linkId, ownerId, lista) =>
    Visita.insertMany(lista.map(({ haceDias = 0, referer = null }) => ({
        linkId, ownerId, referer, fecha: new Date(Date.now() - haceDias * UN_DIA_MS),
    })));

const estadisticas = (auth, id, query = {}) =>
    api().get(`/api/estadisticas/enlaces/${id}`).query(query).set(auth);

describe('Estadísticas de un enlace', () => {
    it('requiere autenticación', async () => {
        const res = await api().get(`/api/estadisticas/enlaces/${new mongoose.Types.ObjectId()}`);
        expect(res.status).toBe(401);
    });

    it('rechaza un id inválido', async () => {
        const { auth } = await usuarioConToken();
        const res = await estadisticas(auth, 'no-es-id');
        expect(res.status).toBe(400);
    });

    it('devuelve los clics por día con días vacíos a 0 y los sitios de origen', async () => {
        const yo = await usuarioConToken();
        const enlace = await crearEnlace(yo.auth);
        await visitas(enlace._id, yo.user._id, [
            { referer: 'twitter.com' },
            { referer: 'twitter.com' },
            { referer: null },
            { haceDias: 3, referer: 'github.com' },
            { haceDias: 45, referer: 'viejo.com' }, // fuera de los 30 días
        ]);

        const res = await estadisticas(yo.auth, enlace._id, { tz: 'UTC' });

        expect(res.status).toBe(200);
        expect(res.body.dias).toHaveLength(30);
        expect(res.body.total).toBe(4);
        expect(res.body.dias.at(-1).clics).toBe(3);
        expect(res.body.dias.at(-4).clics).toBe(1);
        expect(res.body.dias.at(-2).clics).toBe(0);
        expect(res.body.sitios).toEqual([
            { sitio: 'twitter.com', clics: 2 },
            { sitio: null, clics: 1 },
            { sitio: 'github.com', clics: 1 },
        ]);
    });

    it('acepta 7 o 90 días y vuelve a 30 con un valor no permitido', async () => {
        const { auth } = await usuarioConToken();
        const enlace = await crearEnlace(auth);

        expect((await estadisticas(auth, enlace._id, { dias: 7 })).body.dias).toHaveLength(7);
        expect((await estadisticas(auth, enlace._id, { dias: 90 })).body.dias).toHaveLength(90);
        expect((await estadisticas(auth, enlace._id, { dias: 5000 })).body.dias).toHaveLength(30);
    });

    it('agrupa los días en la zona horaria pedida y tolera una zona inválida', async () => {
        const { auth, user } = await usuarioConToken();
        const enlace = await crearEnlace(auth);
        await visitas(enlace._id, user._id, [{}]);

        const res = await estadisticas(auth, enlace._id, { tz: 'America/Guayaquil' });
        expect(res.body.total).toBe(1);
        const hoyAlla = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guayaquil' }).format(new Date());
        expect(res.body.dias.at(-1).fecha).toBe(hoyAlla);

        const invalida = await estadisticas(auth, enlace._id, { tz: 'Marte/Olympus' });
        expect(invalida.status).toBe(200);
    });

    it('no muestra las visitas de un enlace ajeno', async () => {
        const dueño = await usuarioConToken();
        const otro = await usuarioConToken();
        const enlace = await crearEnlace(dueño.auth);
        await visitas(enlace._id, dueño.user._id, [{ referer: 'twitter.com' }]);

        const res = await estadisticas(otro.auth, enlace._id);

        expect(res.status).toBe(200);
        expect(res.body.total).toBe(0);
        expect(res.body.sitios).toEqual([]);
    });

    it('cuenta las visitas que llegan por la redirección', async () => {
        const { auth } = await usuarioConToken();
        const enlace = await crearEnlace(auth, { urlDestino: 'https://example.com', customUrl: 'stats-demo' });

        await api().get('/stats-demo').set('Referer', 'https://www.linkedin.com/feed/');
        await esperarPendientes();

        const res = await estadisticas(auth, enlace._id);
        expect(res.body.total).toBe(1);
        expect(res.body.sitios).toEqual([{ sitio: 'www.linkedin.com', clics: 1 }]);
    });

    it('al borrar un enlace se borran sus visitas', async () => {
        const yo = await usuarioConToken();
        const borrado = await crearEnlace(yo.auth);
        const otro = await crearEnlace(yo.auth, { urlDestino: 'https://otro.com' });
        await visitas(borrado._id, yo.user._id, [{}, {}]);
        await visitas(otro._id, yo.user._id, [{}]);

        await api().delete(`/api/urls/${borrado._id}`).set(yo.auth);
        await esperarPendientes();

        expect(await Visita.countDocuments({ linkId: borrado._id })).toBe(0);
        expect(await Visita.countDocuments({ linkId: otro._id })).toBe(1);
    });

    it('las visitas caducan solas al año (índice TTL)', async () => {
        const indices = await Visita.collection.indexes();
        const ttl = indices.find((i) => i.key.fecha === 1 && Object.keys(i.key).length === 1);
        expect(ttl?.expireAfterSeconds).toBe(RETENCION_DIAS * 24 * 60 * 60);
    });

    it.each([
        // Madrid adelanta la hora el 29 de marzo de 2026 (ese día dura 23 h)
        ['Europe/Madrid', '2026-03-30T00:30:00+02:00', '2026-03-30'],
        // Nueva York la atrasa el 1 de noviembre de 2026 (ese día dura 25 h)
        ['America/New_York', '2026-11-02T23:30:00-05:00', '2026-11-02'],
        ['America/New_York', '2026-03-09T00:30:00-04:00', '2026-03-09'],
    ])('con cambio de horario (%s) no salta ni repite días', async (zonaHoraria, instante, hoy) => {
        const { user } = await usuarioConToken();
        const { dias } = await estadisticasDeEnlace({
            linkId: new mongoose.Types.ObjectId(), ownerId: user._id, dias: 7, zonaHoraria, ahora: new Date(instante),
        });
        const fechas = dias.map((d) => d.fecha);

        expect(fechas).toHaveLength(7);
        expect(new Set(fechas).size).toBe(7);
        expect(fechas.at(-1)).toBe(hoy);
        // Días consecutivos
        fechas.slice(1).forEach((f, i) => {
            expect(Date.parse(f) - Date.parse(fechas[i])).toBe(UN_DIA_MS);
        });
    });
});
