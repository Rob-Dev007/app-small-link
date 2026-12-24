import { describe, it, expect, vi, afterEach } from 'vitest';
import clienteAxios, { SESION_CADUCADA, TIMEOUT_MS } from './axios';

// Adaptador falso: las peticiones no salen a la red y se ve qué cabeceras llevan
const responder = (status, data = {}) => vi.fn(async (config) => {
    const respuesta = { status, data, headers: {}, config };
    if (status >= 400) {
        throw Object.assign(new Error(`HTTP ${status}`), { response: respuesta, config, isAxiosError: true });
    }
    return respuesta;
});

afterEach(() => vi.restoreAllMocks());

describe('clienteAxios', () => {
    it('tiene timeout, pero más largo que el arranque en frío de Render (hasta ~1 min)', () => {
        expect(clienteAxios.defaults.timeout).toBe(TIMEOUT_MS);
        expect(TIMEOUT_MS).toBeGreaterThan(60000);
    });

    it('añade el token de sesión a cada petición', async () => {
        localStorage.setItem('token', 'jwt-123');
        const adapter = responder(200);
        await clienteAxios.get('/urls', { adapter });
        expect(adapter.mock.calls[0][0].headers.Authorization).toBe('Bearer jwt-123');
    });

    it('nunca envía el token a una URL absoluta de otro sitio', async () => {
        localStorage.setItem('token', 'jwt-123');
        const adapter = responder(200);
        await clienteAxios.get('https://otro-sitio.example/robar', { adapter });
        await clienteAxios.get('https://api.test/api/urls', { adapter });

        expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined();
        expect(adapter.mock.calls[1][0].headers.Authorization).toBe('Bearer jwt-123');
    });

    it('sin sesión no envía cabecera de autorización', async () => {
        const adapter = responder(200);
        await clienteAxios.get('/urls', { adapter });
        expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined();
    });

    it('un 401 borra el token y avisa a la app de que la sesión caducó', async () => {
        localStorage.setItem('token', 'caducado');
        const aviso = vi.fn();
        window.addEventListener(SESION_CADUCADA, aviso);

        await expect(clienteAxios.get('/urls', { adapter: responder(401) })).rejects.toThrow();

        expect(localStorage.getItem('token')).toBeNull();
        expect(aviso).toHaveBeenCalledTimes(1);
        window.removeEventListener(SESION_CADUCADA, aviso);
    });

    it('un 401 del login son credenciales incorrectas, no una sesión caducada', async () => {
        localStorage.setItem('token', 'de-otra-sesion');
        const aviso = vi.fn();
        window.addEventListener(SESION_CADUCADA, aviso);

        await expect(clienteAxios.post('/user/login', {}, { adapter: responder(401) })).rejects.toThrow();

        expect(aviso).not.toHaveBeenCalled();
        expect(localStorage.getItem('token')).toBe('de-otra-sesion');
        window.removeEventListener(SESION_CADUCADA, aviso);
    });

    it('otros errores (403, 500) no cierran la sesión', async () => {
        localStorage.setItem('token', 'jwt-123');
        await expect(clienteAxios.get('/urls/1', { adapter: responder(403) })).rejects.toThrow();
        await expect(clienteAxios.get('/urls', { adapter: responder(500) })).rejects.toThrow();
        expect(localStorage.getItem('token')).toBe('jwt-123');
    });
});
