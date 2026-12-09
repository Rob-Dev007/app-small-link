import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api, crearUsuario } from './helpers.js';
import { esperarPendientes } from '../src/shared/events/eventBus.js';

// Sustituye el envío real por un espía: los tests nunca mandan emails
vi.mock('../src/modules/notifications/sendEmail.js', () => ({ default: vi.fn() }));
const { default: sendEmail } = await import('../src/modules/notifications/sendEmail.js');

beforeEach(() => sendEmail.mockReset());

describe('Notificaciones', () => {
    it('al registrarse se envía el email de confirmación con un enlace válido', async () => {
        await api().post('/api/user')
            .send({ nombres: 'Ana', apellidos: 'Pérez', correo: 'ana@test.com', password: 'password123' });
        await esperarPendientes();

        expect(sendEmail).toHaveBeenCalledTimes(1);
        const email = sendEmail.mock.calls[0][0];
        expect(email.to).toBe('ana@test.com');
        expect(email.text).toMatch(/\/confirmar\/[a-z0-9]+\s/); // sin la llave sobrante "}"
        expect(email.text).not.toContain('}');
    });

    it('al pedir recuperar la contraseña se envía el email con el token', async () => {
        const { correo } = await crearUsuario();
        await api().post('/api/user/olvide-password').send({ correo });
        await esperarPendientes();

        expect(sendEmail).toHaveBeenCalledTimes(1);
        expect(sendEmail.mock.calls[0][0].html).toMatch(/\/olvide-password\/[a-z0-9]+/);
    });

    it('escapa el HTML que venga en el nombre', async () => {
        await api().post('/api/user')
            .send({ nombres: '<img src=x onerror=alert(1)>', apellidos: 'X', correo: 'xss@test.com', password: 'password123' });
        await esperarPendientes();

        const { html } = sendEmail.mock.calls[0][0];
        expect(html).not.toContain('<img');
        expect(html).toContain('&lt;img');
    });

    it('si el envío falla, el registro responde igualmente', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        sendEmail.mockRejectedValueOnce(new Error('SMTP caído'));

        const res = await api().post('/api/user')
            .send({ nombres: 'Ana', apellidos: 'Pérez', correo: 'falla@test.com', password: 'password123' });
        await esperarPendientes();

        expect(res.status).toBe(201);
        expect(error).toHaveBeenCalled();
        error.mockRestore();
    });
});
