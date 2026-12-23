import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Sustituye Mailtrap: se comprueba con qué opciones se crea el transporte, sin enviar nada
const sendMail = vi.fn();
vi.mock('mailtrap', () => ({ MailtrapTransport: vi.fn((opciones) => ({ opciones })) }));
vi.mock('nodemailer', () => ({ default: { createTransport: vi.fn(() => ({ sendMail })) } }));
const { MailtrapTransport } = await import('mailtrap');
const { default: sendEmail } = await import('../src/modules/notifications/sendEmail.js');

const email = { to: 'ana@test.com', subject: 'Hola', text: 't', html: '<p>t</p>' };
const ENTORNO = { EMAIL_ENABLED: 'true', EMAIL_PROVIDER: 'mailtrap', MAILTRAP_API_KEY: 'clave', MAILTRAP_INBOX_ID: '123' };

describe('sendEmail', () => {
    beforeEach(() => {
        Object.assign(process.env, ENTORNO);
        sendMail.mockReset();
        sendMail.mockResolvedValue({ messageId: 'id-1' });
        MailtrapTransport.mockClear();
        vi.spyOn(console, 'log').mockImplementation(() => {});
    });
    afterEach(() => {
        Object.keys(ENTORNO).forEach((k) => delete process.env[k]);
        delete process.env.EMAIL_SANDBOX;
        process.env.EMAIL_ENABLED = 'false';
        vi.restoreAllMocks();
    });

    it('por defecto usa el sandbox de Mailtrap (los emails no salen)', async () => {
        await sendEmail(email);
        expect(MailtrapTransport).toHaveBeenLastCalledWith({ token: 'clave', sandbox: true, testInboxId: '123' });
    });

    it('con EMAIL_SANDBOX=false envía de verdad', async () => {
        process.env.EMAIL_SANDBOX = 'false';
        await sendEmail(email);
        expect(MailtrapTransport).toHaveBeenLastCalledWith({ token: 'clave' });
    });

    it('reutiliza el transporte entre emails', async () => {
        process.env.MAILTRAP_INBOX_ID = 'otra-bandeja';
        await sendEmail(email);
        await sendEmail(email);
        expect(MailtrapTransport).toHaveBeenCalledTimes(1);
        expect(sendMail).toHaveBeenCalledTimes(2);
    });

    it('si falla, conserva el error original como causa', async () => {
        const original = new Error('401 token inválido');
        sendMail.mockRejectedValueOnce(original);

        const error = await sendEmail(email).catch((e) => e);
        expect(error.message).toBe('Fallo al enviar el email');
        expect(error.cause).toBe(original);
    });

    it('desactivado no envía nada', async () => {
        process.env.EMAIL_ENABLED = 'false';
        await sendEmail(email);
        expect(sendMail).not.toHaveBeenCalled();
    });
});
