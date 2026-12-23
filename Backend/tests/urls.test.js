import { describe, it, expect } from 'vitest';
import Url from '../src/modules/links/url.model.js';
import { api, usuarioConToken } from './helpers.js';

const crear = (auth, body) => api().post('/api/urls').set(auth).send(body);

describe('Crear URLs', () => {
    it('requiere autenticación', async () => {
        const res = await api().post('/api/urls').send({ urlDestino: 'https://example.com' });
        expect(res.status).toBe(401);
    });

    it('crea una URL con alias y descripción', async () => {
        const { auth } = await usuarioConToken();
        const res = await crear(auth, { urlDestino: 'https://example.com', customUrl: 'mi-link', descripcion: 'demo' });

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ urlDestino: 'https://example.com', customUrl: 'mi-link', clicks: 0 });
        expect(res.body.shortUrlId).toHaveLength(8);
    });

    it('acepta el formulario con alias y descripción vacíos', async () => {
        const { auth } = await usuarioConToken();
        const res = await crear(auth, { urlDestino: 'https://example.com', customUrl: '', descripcion: '' });

        expect(res.status).toBe(200);
        expect(res.body.customUrl).toBeUndefined();
    });

    it('rechaza un alias en uso', async () => {
        const { auth } = await usuarioConToken();
        await crear(auth, { urlDestino: 'https://a.com', customUrl: 'repetido' });
        const res = await crear(auth, { urlDestino: 'https://b.com', customUrl: 'repetido' });

        expect(res.status).toBe(409);
        expect(res.body.msg).toBe('Ese alias ya está en uso, prueba con otro');
    });

    // Regresión: un alias igual al código corto de otro enlace secuestraba su redirección
    it('no permite un alias igual al código corto de otro enlace', async () => {
        const victima = await usuarioConToken();
        const atacante = await usuarioConToken();
        const { body: suyo } = await crear(victima.auth, { urlDestino: 'https://banco.example' });

        const res = await crear(atacante.auth, { urlDestino: 'https://phishing.example', customUrl: suyo.shortUrlId });
        expect(res.status).toBe(409);

        const { body: mio } = await crear(atacante.auth, { urlDestino: 'https://phishing.example' });
        const editar = await api().put(`/api/urls/${mio._id}`).set(atacante.auth).send({ customUrl: suyo.shortUrlId });
        expect(editar.status).toBe(409);

        const visita = await api().get(`/${suyo.shortUrlId}`);
        expect(visita.headers.location).toBe('https://banco.example');
    });

    it('al editar se puede conservar el propio alias', async () => {
        const { auth } = await usuarioConToken();
        const { body } = await crear(auth, { urlDestino: 'https://a.com', customUrl: 'mio' });
        const res = await api().put(`/api/urls/${body._id}`).set(auth).send({ customUrl: 'mio', descripcion: 'nueva' });
        expect(res.status).toBe(200);
    });

    it.each([
        ['protocolo javascript', { urlDestino: 'javascript:alert(1)' }],
        ['texto que no es url', { urlDestino: 'hola' }],
        ['alias con espacios', { urlDestino: 'https://a.com', customUrl: 'con espacio' }],
        ['alias reservado', { urlDestino: 'https://a.com', customUrl: 'api' }],
    ])('rechaza datos inválidos: %s', async (_, body) => {
        const { auth } = await usuarioConToken();
        const res = await crear(auth, body);
        expect(res.status).toBe(400);
    });

    it('ignora un userId enviado en el body', async () => {
        const dueño = await usuarioConToken();
        const otro = await usuarioConToken();
        const res = await crear(dueño.auth, { urlDestino: 'https://a.com', userId: otro.user._id.toString() });

        expect(res.body.userId).toBe(dueño.user._id.toString());
    });
});

describe('Listar URLs', () => {
    it('pagina y solo muestra las URLs del usuario', async () => {
        const yo = await usuarioConToken();
        const otro = await usuarioConToken();
        for (let i = 0; i < 3; i++) await crear(yo.auth, { urlDestino: `https://a.com/${i}` });
        await crear(otro.auth, { urlDestino: 'https://otro.com' });

        const res = await api().get('/api/urls?page=1&limit=2').set(yo.auth);

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ total: 3, totalPages: 2, currentPage: 1, hasNextPage: true, pageSize: 2 });
        expect(res.body.urls).toHaveLength(2);
    });

    it('busca por alias y trata los caracteres especiales como texto', async () => {
        const { auth } = await usuarioConToken();
        await crear(auth, { urlDestino: 'https://a.com', customUrl: 'promo-1' });
        await crear(auth, { urlDestino: 'https://b.com', customUrl: 'otro' });

        const promo = await api().get('/api/urls').query({ search: 'promo' }).set(auth);
        expect(promo.body.total).toBe(1);

        const regex = await api().get('/api/urls').query({ search: '(a+)+$' }).set(auth);
        expect(regex.status).toBe(200);
        expect(regex.body.total).toBe(0);
    });

    it('incluye el resumen de todos los enlaces del usuario, sin importar la búsqueda', async () => {
        const yo = await usuarioConToken();
        const otro = await usuarioConToken();
        const a = await crear(yo.auth, { urlDestino: 'https://a.com', customUrl: 'promo-a' });
        await crear(yo.auth, { urlDestino: 'https://b.com' });
        await crear(otro.auth, { urlDestino: 'https://otro.com' });
        await Url.updateOne({ _id: a.body._id }, { clicks: 5 });

        const res = await api().get('/api/urls').query({ search: 'nada' }).set(yo.auth);

        expect(res.body.total).toBe(0);
        expect(res.body.resumen).toEqual({ enlaces: 2, clics: 5, maxClics: 5 });
    });

    it('el resumen es cero si el usuario no tiene enlaces', async () => {
        const { auth } = await usuarioConToken();
        const res = await api().get('/api/urls').set(auth);
        expect(res.body.resumen).toEqual({ enlaces: 0, clics: 0, maxClics: 0 });
    });

    it('usa valores por defecto si la paginación no es válida', async () => {
        const { auth } = await usuarioConToken();
        const res = await api().get('/api/urls?page=-3&limit=999').set(auth);

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ currentPage: 1, pageSize: 8 });
    });
});

describe('Ver, editar y borrar URLs', () => {
    const preparar = async () => {
        const dueño = await usuarioConToken();
        const otro = await usuarioConToken();
        const { body: url } = await crear(dueño.auth, { urlDestino: 'https://a.com', descripcion: 'original' });
        return { dueño, otro, url };
    };

    it('el dueño puede ver, editar y borrar su URL', async () => {
        const { dueño, url } = await preparar();

        expect((await api().get(`/api/urls/${url._id}`).set(dueño.auth)).status).toBe(200);

        const editar = await api().put(`/api/urls/${url._id}`).set(dueño.auth).send({ descripcion: 'cambiada' });
        expect(editar.status).toBe(200);
        expect(editar.body.descripcion).toBe('cambiada');

        expect((await api().delete(`/api/urls/${url._id}`).set(dueño.auth)).status).toBe(200);
        expect(await Url.findById(url._id)).toBeNull();
    });

    it('otro usuario recibe 403 y la URL no cambia', async () => {
        const { otro, url } = await preparar();

        expect((await api().get(`/api/urls/${url._id}`).set(otro.auth)).status).toBe(403);
        expect((await api().put(`/api/urls/${url._id}`).set(otro.auth).send({ descripcion: 'hack' })).status).toBe(403);
        expect((await api().delete(`/api/urls/${url._id}`).set(otro.auth)).status).toBe(403);

        const enDb = await Url.findById(url._id);
        expect(enDb.descripcion).toBe('original');
    });

    it('nadie puede gestionar un enlace público (sin dueño)', async () => {
        const { auth } = await usuarioConToken();
        const publica = await Url.create({ urlDestino: 'https://a.com', isPublic: true, userId: null });

        expect((await api().get(`/api/urls/${publica._id}`).set(auth)).status).toBe(403);
        expect((await api().delete(`/api/urls/${publica._id}`).set(auth)).status).toBe(403);
    });

    it('al editar con campos vacíos se borran el alias y la descripción', async () => {
        const { dueño } = await preparar();
        const { body: url } = await crear(dueño.auth, { urlDestino: 'https://b.com', customUrl: 'para-borrar', descripcion: 'algo' });

        const res = await api().put(`/api/urls/${url._id}`).set(dueño.auth)
            .send({ urlDestino: 'https://b.com', customUrl: '', descripcion: '' });

        expect(res.status).toBe(200);
        expect(res.body.customUrl).toBeUndefined();
        expect(res.body.descripcion).toBe('');
        // Sin alias ya no redirige por él, y el alias queda libre para otro enlace
        expect((await api().get('/para-borrar')).status).toBe(404);
        expect((await crear(dueño.auth, { urlDestino: 'https://c.com', customUrl: 'para-borrar' })).status).toBe(200);
    });

    it('varios enlaces pueden quedarse sin alias (índice único sparse)', async () => {
        const { dueño } = await preparar();
        const { body: a } = await crear(dueño.auth, { urlDestino: 'https://b.com', customUrl: 'alias-a' });
        const { body: b } = await crear(dueño.auth, { urlDestino: 'https://c.com', customUrl: 'alias-b' });

        expect((await api().put(`/api/urls/${a._id}`).set(dueño.auth).send({ customUrl: '' })).status).toBe(200);
        expect((await api().put(`/api/urls/${b._id}`).set(dueño.auth).send({ customUrl: '' })).status).toBe(200);
    });

    it('los campos que no llegan no cambian', async () => {
        const { dueño, url } = await preparar();
        const res = await api().put(`/api/urls/${url._id}`).set(dueño.auth).send({ urlDestino: 'https://nuevo.com' });

        expect(res.body).toMatchObject({ urlDestino: 'https://nuevo.com', descripcion: 'original' });
    });

    it('responde 400 con un id inválido y 404 si no existe', async () => {
        const { dueño } = await preparar();
        expect((await api().get('/api/urls/no-es-id').set(dueño.auth)).status).toBe(400);
        expect((await api().get('/api/urls/507f1f77bcf86cd799439011').set(dueño.auth)).status).toBe(404);
    });
});

describe('Destinos no permitidos', () => {
    it.each([
        'http://localhost:3000/admin',
        'http://app.localhost',
        'http://127.0.0.1',
        'http://2130706433', // 127.0.0.1 escrito como número
        'http://10.0.0.5',
        'http://172.16.4.1',
        'http://192.168.1.1/config',
        'http://169.254.169.254/latest/meta-data',
        'http://[::1]:8080',
        'http://[::ffff:127.0.0.1]',
        'http://[fd00::1]',
    ])('rechaza %s', async (urlDestino) => {
        const { auth } = await usuarioConToken();
        const res = await crear(auth, { urlDestino });

        expect(res.status).toBe(400);
        expect(res.body.msg).toMatch(/red interna/);
    });

    it.each(['https://example.com', 'http://8.8.8.8', 'http://172.32.0.1', 'https://localhost.example.com'])(
        'acepta %s', async (urlDestino) => {
            const { auth } = await usuarioConToken();
            expect((await crear(auth, { urlDestino })).status).toBe(200);
        },
    );

    it('no permite apuntar a un enlace corto del propio dominio (bucles de redirección)', async () => {
        const { auth } = await usuarioConToken();
        const res = await api().post('/api/urls').set(auth).set('Host', 'sl.example')
            .send({ urlDestino: 'https://sl.example/abc' });

        expect(res.status).toBe(400);
        expect(res.body.msg).toBe('El enlace no puede apuntar a otro enlace corto');
    });

    it.each(['https://sl.example./abc', 'https://SL.EXAMPLE:443/abc', 'https://sl.example../abc'])(
        'normaliza el dominio antes de compararlo: %s', async (urlDestino) => {
            const { auth } = await usuarioConToken();
            const res = await api().post('/api/urls').set(auth).set('Host', 'sl.example').send({ urlDestino });
            expect(res.status).toBe(400);
        },
    );

    it('tampoco al editar ni en el acortador público', async () => {
        const { auth } = await usuarioConToken();
        const { body: url } = await crear(auth, { urlDestino: 'https://example.com' });

        const editar = await api().put(`/api/urls/${url._id}`).set(auth).set('Host', 'sl.example')
            .send({ urlDestino: 'https://SL.example/x' });
        const publica = await api().post('/api/public/shorten').set('Host', 'sl.example')
            .send({ urlDestino: 'https://sl.example/x' });

        expect(editar.status).toBe(400);
        expect(publica.status).toBe(400);
    });
});

describe('Concurrencia', () => {
    it('dos peticiones simultáneas con el mismo alias: una lo consigue y la otra recibe el mensaje de alias ocupado', async () => {
        const { auth } = await usuarioConToken();
        const respuestas = await Promise.all([1, 2, 3].map((n) =>
            crear(auth, { urlDestino: `https://sitio${n}.com`, customUrl: 'carrera' })));

        const estados = respuestas.map((r) => r.status).sort();
        expect(estados).toEqual([200, 409, 409]);
        respuestas.filter((r) => r.status === 409)
            .forEach((r) => expect(r.body.msg).toBe('Ese alias ya está en uso, prueba con otro'));
        expect(await Url.countDocuments({ customUrl: 'carrera' })).toBe(1);
    });
});

describe('Índices', () => {
    it('lista los enlaces de un usuario con un índice (sin recorrer la colección)', async () => {
        const indices = await Url.collection.indexes();
        expect(indices.some((i) => i.key.userId === 1 && i.key.createdAt === -1)).toBe(true);
    });
});
