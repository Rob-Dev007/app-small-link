import { describe, it, expect } from 'vitest';
import User from '../src/modules/identity/user.model.js';
import { api, crearUsuario, usuarioConToken, tokenDeRegistro, tokenDeRecuperacion } from './helpers.js';
import { hashToken } from '../src/modules/identity/generarToken.js';
import { suscribir } from '../src/shared/events/eventBus.js';
import { EVENTOS } from '../src/shared/events/eventos.js';

const nuevo = { nombres: 'Ana', apellidos: 'Pérez', correo: 'ana@test.com', password: 'password123' };

describe('Registro', () => {
    it('crea el usuario sin devolver hash ni token, y guarda solo el hash del token', async () => {
        const token = tokenDeRegistro();
        const res = await api().post('/api/user').send(nuevo);

        expect(res.status).toBe(201);
        expect(res.body).toEqual({ msg: expect.any(String) });

        const user = await User.findOne({ correo: nuevo.correo });
        expect(user.confirmado).toBe(false);
        expect(user.password).not.toBe(nuevo.password);
        // Token criptográfico de 32 bytes; en la BD solo su hash SHA-256
        expect(await token).toMatch(/^[a-f0-9]{64}$/);
        expect(user.tokenConfirmacion).toBe(hashToken(await token));
    });

    it('ignora campos no permitidos como confirmado', async () => {
        await api().post('/api/user').send({ ...nuevo, confirmado: true, tokenConfirmacion: 'puesto-por-mi', tokenVersion: 9 });

        const user = await User.findOne({ correo: nuevo.correo });
        expect(user.confirmado).toBe(false);
        expect(user.tokenConfirmacion).not.toBe('puesto-por-mi');
        expect(user.tokenVersion).toBe(0);
    });

    it('genera un token de confirmación distinto por usuario', async () => {
        await api().post('/api/user').send(nuevo);
        await api().post('/api/user').send({ ...nuevo, correo: 'otra@test.com' });

        const [a, b] = await User.find({});
        expect(a.tokenConfirmacion).not.toBe(b.tokenConfirmacion);
    });

    it('responde igual si el correo ya tiene cuenta (no revela qué correos existen)', async () => {
        const primero = await api().post('/api/user').send(nuevo);
        const repetido = await api().post('/api/user').send({ ...nuevo, correo: 'ANA@Test.com', password: 'otra-clave-123' });

        expect(repetido.status).toBe(primero.status);
        expect(repetido.body).toEqual(primero.body);
        expect(await User.countDocuments()).toBe(1);
    });

    it('a una cuenta sin confirmar le reenvía la confirmación sin cambiar su contraseña', async () => {
        const primero = tokenDeRegistro();
        await api().post('/api/user').send(nuevo);
        const tokenViejo = await primero;

        const segundo = tokenDeRegistro();
        await api().post('/api/user').send({ ...nuevo, password: 'puesta-por-otro' });
        const tokenNuevo = await segundo;

        expect(tokenNuevo).not.toBe(tokenViejo);
        expect((await api().get(`/api/user/confirmar/${tokenViejo}`)).status).toBe(400);
        expect((await api().get(`/api/user/confirmar/${tokenNuevo}`)).status).toBe(200);

        const login = await api().post('/api/user/login').send({ correo: nuevo.correo, password: nuevo.password });
        expect(login.status).toBe(200);
    });

    it('a una cuenta confirmada le avisa por email y no toca su contraseña', async () => {
        const { correo, password } = await crearUsuario();
        const aviso = new Promise((resolve) => {
            const baja = suscribir(EVENTOS.CUENTA_EXISTENTE, (datos) => { baja(); resolve(datos); });
        });

        const res = await api().post('/api/user').send({ ...nuevo, correo, password: 'puesta-por-otro' });

        expect(res.status).toBe(201);
        expect(await aviso).toMatchObject({ correo });
        const login = await api().post('/api/user/login').send({ correo, password });
        expect(login.status).toBe(200);
    });

    it('guarda el correo en minúsculas', async () => {
        await api().post('/api/user').send({ ...nuevo, correo: '  Ana@TEST.com ' });
        expect(await User.exists({ correo: 'ana@test.com' })).toBeTruthy();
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
        const pendiente = tokenDeRegistro();
        await api().post('/api/user').send(nuevo);
        const token = await pendiente;

        const confirmar = await api().get(`/api/user/confirmar/${token}`);
        expect(confirmar.status).toBe(200);

        const login = await api().post('/api/user/login').send({ correo: nuevo.correo, password: nuevo.password });
        expect(login.status).toBe(200);
        expect(login.body.token).toEqual(expect.any(String));
        expect(login.body).toMatchObject({ nombres: nuevo.nombres, correo: nuevo.correo });
        expect(login.body.password).toBeUndefined();

        // El enlace es de un solo uso
        expect((await api().get(`/api/user/confirmar/${token}`)).status).toBe(400);
    });

    it('con dos peticiones simultáneas, el enlace de confirmación solo vale una vez', async () => {
        const pendiente = tokenDeRegistro();
        await api().post('/api/user').send(nuevo);
        const token = await pendiente;

        const respuestas = await Promise.all([1, 2, 3].map(() => api().get(`/api/user/confirmar/${token}`)));
        expect(respuestas.map((r) => r.status).sort()).toEqual([200, 400, 400]);
    });

    it('rechaza un token de confirmación inválido', async () => {
        expect((await api().get('/api/user/confirmar/token-falso')).status).toBe(400);
        expect((await api().get(`/api/user/confirmar/${'a'.repeat(64)}`)).status).toBe(400);
    });

    it('no acepta el hash guardado en la BD como token (solo vale el token del email)', async () => {
        await api().post('/api/user').send(nuevo);
        const { tokenConfirmacion } = await User.findOne({ correo: nuevo.correo });
        expect((await api().get(`/api/user/confirmar/${tokenConfirmacion}`)).status).toBe(400);
    });

    it('entra aunque el correo se escriba con otras mayúsculas', async () => {
        const { correo, password } = await crearUsuario();
        const res = await api().post('/api/user/login').send({ correo: correo.toUpperCase(), password });
        expect(res.status).toBe(200);
    });

    it('no deja entrar a una cuenta sin confirmar', async () => {
        const { correo, password } = await crearUsuario({ confirmado: false });
        const res = await api().post('/api/user/login').send({ correo, password });

        expect(res.status).toBe(403);
        expect(res.body.msg).toBe('Tu cuenta no ha sido confirmada');
    });

    // Enumeración: con la respuesta no se puede saber si el correo está registrado
    it('responde igual si el correo no existe que si la contraseña es incorrecta', async () => {
        const { correo, password } = await crearUsuario({ confirmado: false });
        const malPassword = await api().post('/api/user/login').send({ correo, password: 'otra-cosa' });
        const noExiste = await api().post('/api/user/login').send({ correo: 'nadie@test.com', password });

        expect(malPassword.status).toBe(401);
        expect(noExiste.status).toBe(401);
        expect(malPassword.body).toEqual(noExiste.body);
        expect(noExiste.body.msg).toBe('Correo o contraseña incorrectos');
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

    it('devuelve solo datos públicos (sin tokens ni versión de sesión)', async () => {
        const { auth } = await usuarioConToken();
        const { body } = await api().get('/api/user/perfil').set(auth);
        expect(Object.keys(body.user).sort()).toEqual(['_id', 'apellidos', 'correo', 'nombres']);
    });

    it('sin token o con token inválido responde 401', async () => {
        expect((await api().get('/api/user/perfil')).status).toBe(401);
        expect((await api().get('/api/user/perfil').set('Authorization', 'Bearer falso')).status).toBe(401);
        expect((await api().get('/api/user/perfil').set('Authorization', 'BearerX')).status).toBe(401);
    });

    it('rechaza un JWT firmado con otro algoritmo (alg: none)', async () => {
        const { user } = await crearUsuario();
        const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
        const sinFirma = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ id: user.id, v: 0 })}.`;
        expect((await api().get('/api/user/perfil').set('Authorization', `Bearer ${sinFirma}`)).status).toBe(401);
    });
});

describe('Recuperar contraseña', () => {
    it('permite cambiar la contraseña con el token enviado', async () => {
        const { correo } = await crearUsuario();

        const pendiente = tokenDeRecuperacion();
        const solicitar = await api().post('/api/user/olvide-password').send({ correo });
        expect(solicitar.status).toBe(200);
        const token = await pendiente;

        expect((await api().get(`/api/user/olvide-password/${token}`)).status).toBe(200);

        const cambiar = await api().post(`/api/user/olvide-password/${token}`).send({ password: 'nueva-clave-123' });
        expect(cambiar.status).toBe(200);

        const login = await api().post('/api/user/login').send({ correo, password: 'nueva-clave-123' });
        expect(login.status).toBe(200);

        // Un solo uso
        expect((await api().get(`/api/user/olvide-password/${token}`)).status).toBe(400);
    });

    it('responde lo mismo exista o no el correo', async () => {
        const { correo } = await crearUsuario();
        const existe = await api().post('/api/user/olvide-password').send({ correo });
        const noExiste = await api().post('/api/user/olvide-password').send({ correo: 'nadie@test.com' });

        expect(existe.status).toBe(200);
        expect(noExiste.status).toBe(200);
        expect(existe.body).toEqual(noExiste.body);
    });

    it('el enlace de recuperación caduca a la hora', async () => {
        const { correo } = await crearUsuario();
        const pendiente = tokenDeRecuperacion();
        await api().post('/api/user/olvide-password').send({ correo });
        const token = await pendiente;

        await User.updateOne({ correo }, { recuperacionExpira: new Date(Date.now() - 1000) });
        expect((await api().get(`/api/user/olvide-password/${token}`)).status).toBe(400);
        expect((await api().post(`/api/user/olvide-password/${token}`).send({ password: 'nueva-clave-123' })).status).toBe(400);
    });

    it('recuperar la contraseña confirma la cuenta y cierra las sesiones abiertas', async () => {
        const { correo, auth } = await usuarioConToken();
        await User.updateOne({ correo }, { confirmado: false });
        const pendiente = tokenDeRecuperacion();
        await api().post('/api/user/olvide-password').send({ correo });
        await api().post(`/api/user/olvide-password/${await pendiente}`).send({ password: 'nueva-clave-123' });

        expect((await User.findOne({ correo })).confirmado).toBe(true);
        expect((await api().get('/api/user/perfil').set(auth)).status).toBe(401);
    });

    it('con dos peticiones simultáneas, el enlace de recuperación solo vale una vez', async () => {
        const { correo } = await crearUsuario();
        const pendiente = tokenDeRecuperacion();
        await api().post('/api/user/olvide-password').send({ correo });
        const token = await pendiente;

        const [a, b] = await Promise.all([
            api().post(`/api/user/olvide-password/${token}`).send({ password: 'clave-de-a-123' }),
            api().post(`/api/user/olvide-password/${token}`).send({ password: 'clave-de-b-123' }),
        ]);
        expect([a.status, b.status].sort()).toEqual([200, 400]);

        // Solo la contraseña de la petición que ganó sirve para entrar
        const ganadora = a.status === 200 ? 'clave-de-a-123' : 'clave-de-b-123';
        const perdedora = a.status === 200 ? 'clave-de-b-123' : 'clave-de-a-123';
        expect((await api().post('/api/user/login').send({ correo, password: ganadora })).status).toBe(200);
        expect((await api().post('/api/user/login').send({ correo, password: perdedora })).status).toBe(401);
    });

    it('comprobar el enlace al abrir la página no lo gasta', async () => {
        const { correo } = await crearUsuario();
        const pendiente = tokenDeRecuperacion();
        await api().post('/api/user/olvide-password').send({ correo });
        const token = await pendiente;

        expect((await api().get(`/api/user/olvide-password/${token}`)).status).toBe(200);
        expect((await api().get(`/api/user/olvide-password/${token}`)).status).toBe(200);
        expect((await api().post(`/api/user/olvide-password/${token}`).send({ password: 'nueva-clave-123' })).status).toBe(200);
    });

    it('rechaza una contraseña nueva demasiado corta', async () => {
        const res = await api().post(`/api/user/olvide-password/${'a'.repeat(64)}`).send({ password: '123' });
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
        expect((await api().put('/api/user/perfil').send({ nombres: 'A', apellidos: 'B' })).status).toBe(401);
        expect((await api().put('/api/user/password').send({ actual: 'x', nueva: 'nueva-clave-123' })).status).toBe(401);
    });

    it('cambia la contraseña si la actual es correcta', async () => {
        const { auth, correo, password } = await usuarioConToken();
        const res = await api().put('/api/user/password').set(auth).send({ actual: password, nueva: 'otra-clave-456' });

        expect(res.status).toBe(200);
        expect((await api().post('/api/user/login').send({ correo, password })).status).toBe(401);
        expect((await api().post('/api/user/login').send({ correo, password: 'otra-clave-456' })).status).toBe(200);
    });

    it('al cambiar la contraseña se cierran las demás sesiones y la actual recibe un token nuevo', async () => {
        const { auth, correo, password } = await usuarioConToken();
        const otraSesion = await api().post('/api/user/login').send({ correo, password });
        const otra = { Authorization: `Bearer ${otraSesion.body.token}` };

        const res = await api().put('/api/user/password').set(auth).send({ actual: password, nueva: 'otra-clave-456' });

        expect((await api().get('/api/user/perfil').set(auth)).status).toBe(401);
        expect((await api().get('/api/user/perfil').set(otra)).status).toBe(401);
        expect((await api().get('/api/user/perfil').set('Authorization', `Bearer ${res.body.token}`)).status).toBe(200);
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
