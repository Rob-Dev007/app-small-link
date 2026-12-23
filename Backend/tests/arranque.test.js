import { describe, it, expect, vi } from 'vitest';
import { validarEntorno } from '../src/config/env.js';
import { errorHandler } from '../src/shared/middleware/errorHandler.js';
import { api, usuarioConToken } from './helpers.js';

const BASE = {
    MONGODB_URI: 'mongodb+srv://usuario:clave-secreta@cluster.example/db',
    JWT_SECRET: 'x'.repeat(40),
    URL_FRONTEND: 'https://app.example',
};

describe('Variables de entorno', () => {
    it('arranca con la configuración mínima y el puerto por defecto', () => {
        expect(validarEntorno(BASE)).toEqual({ avisos: [], puerto: 4000 });
    });

    it('acepta una URI de MongoDB con varios hosts (réplica), que new URL no sabe leer', () => {
        const uri = 'mongodb://u:p@h1.example:27017,h2.example:27017,h3.example:27017/db?replicaSet=rs0';
        expect(validarEntorno({ ...BASE, MONGODB_URI: uri }).avisos).toEqual([]);
    });

    it('no arranca si falta algo imprescindible, y nombra las variables (nunca sus valores)', () => {
        const entorno = { ...BASE, MONGODB_URI: 'http://no-es-mongo', JWT_SECRET: '' };
        delete entorno.URL_FRONTEND;

        expect(() => validarEntorno(entorno)).toThrow(/MONGODB_URI, JWT_SECRET, URL_FRONTEND/);
        try { validarEntorno(entorno); } catch (error) { expect(error.message).not.toContain('no-es-mongo'); }
    });

    it('avisa de un JWT_SECRET corto sin escribir su valor', () => {
        const { avisos } = validarEntorno({ ...BASE, JWT_SECRET: 'corto-y-secreto' });
        expect(avisos).toHaveLength(1);
        expect(avisos[0]).toMatch(/JWT_SECRET/);
        expect(avisos[0]).not.toContain('corto-y-secreto');
    });

    it('con el email activado avisa de lo que falta, sin impedir el arranque', () => {
        const { avisos } = validarEntorno({ ...BASE, EMAIL_ENABLED: 'true', EMAIL_PROVIDER: 'mailtrap' });
        expect(avisos[0]).toMatch(/MAILTRAP_API_KEY, EMAIL_FROM_ADDRESS, MAILTRAP_INBOX_ID/);

        // Fuera del sandbox no hace falta la bandeja de pruebas
        const real = validarEntorno({
            ...BASE, EMAIL_ENABLED: 'true', EMAIL_PROVIDER: 'mailtrap', EMAIL_SANDBOX: 'false',
            MAILTRAP_API_KEY: 'k', EMAIL_FROM_ADDRESS: 'no-reply@app.example',
        });
        expect(real.avisos).toEqual([]);
    });
});

describe('Salud y CORS', () => {
    it('GET /health responde 200 con la base de datos conectada', async () => {
        const res = await api().get('/health');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ estado: 'ok' });
    });

    it('"health" no se puede usar como alias', async () => {
        const { auth } = await usuarioConToken();
        const res = await api().post('/api/urls').set(auth).send({ urlDestino: 'https://example.com', customUrl: 'Health' });
        expect(res.status).toBe(400);
    });

    it('la API rechaza otros orígenes, pero la redirección no depende de CORS', async () => {
        const { auth } = await usuarioConToken();
        await api().post('/api/urls').set(auth).send({ urlDestino: 'https://example.com', customUrl: 'cors-demo' });

        expect((await api().get('/api/urls').set(auth).set('Origin', 'https://malo.example')).status).toBe(403);
        const redireccion = await api().get('/cors-demo').set('Origin', 'https://otro.example');
        expect(redireccion.status).toBe(302);
        expect(redireccion.headers['access-control-allow-origin']).toBeUndefined();
    });
});

describe('Manejador de errores', () => {
    const respuesta = () => {
        const res = { headersSent: false };
        res.status = vi.fn(() => res);
        res.json = vi.fn(() => res);
        return res;
    };

    it('si la respuesta ya se empezó a enviar, delega en Express', () => {
        const res = { ...respuesta(), headersSent: true };
        const next = vi.fn();
        const error = new Error('a mitad de respuesta');

        errorHandler(error, {}, res, next);

        expect(next).toHaveBeenCalledWith(error);
        expect(res.status).not.toHaveBeenCalled();
    });

    it('un código de estado no válido se trata como error interno sin exponer el mensaje', () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        const res = respuesta();

        errorHandler(Object.assign(new Error('detalle interno'), { status: 200 }), { method: 'GET', originalUrl: '/x' }, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ msg: 'Error interno del servidor' });
        error.mockRestore();
    });

    it('no expone los nombres internos de un ValidationError de Mongoose', () => {
        const res = respuesta();
        const err = Object.assign(new Error('Url validation failed: urlDestino: Path `urlDestino` is required.'), { name: 'ValidationError' });

        errorHandler(err, {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ msg: 'Los datos enviados no son válidos' });
    });
});
