import { describe, it, expect } from 'vitest';
import User from '../src/modules/identity/user.model.js';
import { api, crearUsuario, usuarioConToken } from './helpers.js';

const nuevo = { nombres: 'Ana', apellidos: 'Pérez', correo: 'ana@test.com', password: 'password123' };

describe('Registro', () => {
    it('crea el usuario sin devolver hash ni token', async () => {
        const res = await api().post('/api/user').send(nuevo);

        expect(res.status).toBe(201);
        expect(res.body).toEqual({ msg: expect.any(String) });

        const user = await User.findOne({ correo: nuevo.correo });
        expect(user.confirmado).toBe(false);
        expect(user.password).not.toBe(nuevo.password);
        expect(user.token).toBeTruthy();
    });

    it('ignora campos no permitidos como confirmado', async () => {
        await api().post('/api/user').send({ ...nuevo, confirmado: true, token: 'puesto-por-mi' });

        const user = await User.findOne({ correo: nuevo.correo });
        expect(user.confirmado).toBe(false);
        expect(user.token).not.toBe('puesto-por-mi');
    });

    it('genera un token de confirmación distinto por usuario', async () => {
        await api().post('/api/user').send(nuevo);
        await api().post('/api/user').send({ ...nuevo, correo: 'otra@test.com' });

        const [a, b] = await User.find({});
        expect(a.token).not.toBe(b.token);
    });

    it('rechaza un correo ya registrado', async () => {
        await api().post('/api/user').send(nuevo);
        const res = await api().post('/api/user').send(nuevo);

        expect(res.status).toBe(404);
        expect(res.body.msg).toBe('Usuario ya registrado');
    });

    it.each([
        ['correo inválido', { ...nuevo, correo: 'no-es-correo' }],
        ['contraseña corta', { ...nuevo, password: '123' }],
        ['sin nombre', { ...nuevo, nombres: '' }],
    ])('rechaza datos inválidos: %s', async (_, body) => {
        const res = await api().post('/api/user').send(body);
        expect(res.status).toBe(400);
        expect(res.body.msg).toEqual(expect.any(String));
    });
});

describe('Confirmación y login', () => {
    it('tras confirmar la cuenta, la contraseña sigue funcionando (no se re-hashea)', async () => {
        await api().post('/api/user').send(nuevo);
        const { token } = await User.findOne({ correo: nuevo.correo });

        const confirmar = await api().get(`/api/user/confirmar/${token}`);
        expect(confirmar.status).toBe(200);

        const login = await api().post('/api/user/login').send({ correo: nuevo.correo, password: nuevo.password });
        expect(login.status).toBe(200);
        expect(login.body.token).toEqual(expect.any(String));
        expect(login.body).toMatchObject({ nombres: nuevo.nombres, correo: nuevo.correo });
        expect(login.body.password).toBeUndefined();
    });

    it('rechaza un token de confirmación inválido', async () => {
        const res = await api().get('/api/user/confirmar/token-falso');
        expect(res.status).toBe(400);
    });

    it('no deja entrar a una cuenta sin confirmar', async () => {
        const { correo, password } = await crearUsuario({ confirmado: false });
        const res = await api().post('/api/user/login').send({ correo, password });

        expect(res.status).toBe(400);
        expect(res.body.msg).toBe('Tu cuenta no ha sido confirmada');
    });

    it('rechaza una contraseña incorrecta', async () => {
        const { correo } = await crearUsuario();
        const res = await api().post('/api/user/login').send({ correo, password: 'otra-cosa' });
        expect(res.status).toBe(404);
    });

    it('rechaza un usuario que no existe', async () => {
        const res = await api().post('/api/user/login').send({ correo: 'nadie@test.com', password: 'x' });
        expect(res.status).toBe(400);
    });
});

describe('Perfil', () => {
    it('devuelve el perfil sin la contraseña', async () => {
        const { auth, correo } = await usuarioConToken();
        const res = await api().get('/api/user/perfil').set(auth);

        expect(res.status).toBe(200);
        expect(res.body.user.correo).toBe(correo);
        expect(res.body.user.password).toBeUndefined();
    });

    it('sin token responde 400 y con token falso 403', async () => {
        expect((await api().get('/api/user/perfil')).status).toBe(400);
        expect((await api().get('/api/user/perfil').set('Authorization', 'Bearer falso')).status).toBe(403);
    });
});

describe('Recuperar contraseña', () => {
    it('permite cambiar la contraseña con el token enviado', async () => {
        const { correo } = await crearUsuario();

        const solicitar = await api().post('/api/user/olvide-password').send({ correo });
        expect(solicitar.status).toBe(200);

        const { token } = await User.findOne({ correo });
        expect((await api().get(`/api/user/olvide-password/${token}`)).status).toBe(200);

        const cambiar = await api().post(`/api/user/olvide-password/${token}`).send({ password: 'nueva-clave-123' });
        expect(cambiar.status).toBe(200);

        const login = await api().post('/api/user/login').send({ correo, password: 'nueva-clave-123' });
        expect(login.status).toBe(200);
    });

    it('rechaza una contraseña nueva demasiado corta', async () => {
        const res = await api().post('/api/user/olvide-password/cualquiera').send({ password: '123' });
        expect(res.status).toBe(400);
    });
});

describe('Configuración de la cuenta', () => {
    it('actualiza nombre y apellidos', async () => {
        const { auth } = await usuarioConToken();
        const res = await api().put('/api/user/perfil').set(auth).send({ nombres: '  Ana ', apellidos: 'García' });

        expect(res.status).toBe(200);
        expect(res.body.user).toMatchObject({ nombres: 'Ana', apellidos: 'García' });
        expect(res.body.user.password).toBeUndefined();

        const perfil = await api().get('/api/user/perfil').set(auth);
        expect(perfil.body.user).toMatchObject({ nombres: 'Ana', apellidos: 'García' });
    });

    it('no permite cambiar el correo ni campos internos desde el perfil', async () => {
        const { auth, correo } = await usuarioConToken();
        await api().put('/api/user/perfil').set(auth)
            .send({ nombres: 'Ana', apellidos: 'García', correo: 'otro@test.com', confirmado: false });

        const user = await User.findOne({ correo });
        expect(user).not.toBeNull();
        expect(user.confirmado).toBe(true);
    });

    it('rechaza nombres vacíos o demasiado largos', async () => {
        const { auth } = await usuarioConToken();
        expect((await api().put('/api/user/perfil').set(auth).send({ nombres: ' ', apellidos: 'X' })).status).toBe(400);
        expect((await api().put('/api/user/perfil').set(auth).send({ nombres: 'a'.repeat(51), apellidos: 'X' })).status).toBe(400);
    });

    it('exige iniciar sesión', async () => {
        expect((await api().put('/api/user/perfil').send({ nombres: 'A', apellidos: 'B' })).status).toBe(400);
        expect((await api().put('/api/user/password').send({ actual: 'x', nueva: 'nueva-clave-123' })).status).toBe(400);
    });

    it('cambia la contraseña si la actual es correcta', async () => {
        const { auth, correo, password } = await usuarioConToken();
        const res = await api().put('/api/user/password').set(auth).send({ actual: password, nueva: 'otra-clave-456' });

        expect(res.status).toBe(200);
        expect((await api().post('/api/user/login').send({ correo, password })).status).toBe(404);
        expect((await api().post('/api/user/login').send({ correo, password: 'otra-clave-456' })).status).toBe(200);
    });

    it('rechaza una contraseña actual incorrecta, una nueva corta o igual a la actual', async () => {
        const { auth, password } = await usuarioConToken();
        const cambiar = (body) => api().put('/api/user/password').set(auth).send(body);

        const mala = await cambiar({ actual: 'no-es-esta', nueva: 'otra-clave-456' });
        expect(mala.status).toBe(400);
        expect(mala.body.msg).toBe('La contraseña actual no es correcta');

        expect((await cambiar({ actual: password, nueva: '123' })).status).toBe(400);

        const igual = await cambiar({ actual: password, nueva: password });
        expect(igual.status).toBe(400);
        expect(igual.body.msg).toBe('La nueva contraseña debe ser distinta de la actual');
    });
});
