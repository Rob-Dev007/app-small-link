import request from 'supertest';
import { createApp } from '../src/app.js';
import User from '../src/modules/identity/user.model.js';

export const app = createApp();
export const api = () => request(app);

let contador = 0;

// Crea un usuario directamente en la base de datos
export const crearUsuario = async ({ confirmado = true, password = 'password123' } = {}) => {
    contador += 1;
    const correo = `user${contador}@test.com`;
    const user = await User.create({ nombres: 'Test', apellidos: 'User', correo, password, confirmado });
    return { user, correo, password };
};

// Crea un usuario confirmado y devuelve su JWT
export const usuarioConToken = async () => {
    const datos = await crearUsuario();
    const res = await api().post('/api/user/login').send({ correo: datos.correo, password: datos.password });
    return { ...datos, token: res.body.token, auth: { Authorization: `Bearer ${res.body.token}` } };
};
