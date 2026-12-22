import * as identity from './identity.service.js';

// Solo traduce HTTP <-> servicio. Los errores (AppError) los responde el errorHandler central.

export const registrar = async (req, res) => {
    await identity.registrar(req.body);
    res.status(201).json({ msg: 'Usuario registrado, revisa tu correo para confirmar la cuenta' });
};

export const confirmar = async (req, res) => {
    await identity.confirmar(req.params.token);
    res.json({ msg: 'Usuario confirmado correctamente' });
};

export const autenticar = async (req, res) => {
    res.json(await identity.autenticar(req.body));
};

export const olvidePassword = async (req, res) => {
    await identity.olvidePassword(req.body.correo);
    res.json({ msg: 'Se ha enviado un correo con las instrucciones para recuperar tu cuenta' });
};

export const comprobarToken = async (req, res) => {
    await identity.comprobarToken(req.params.token);
    res.send('Token válido');
};

export const nuevoPassword = async (req, res) => {
    await identity.nuevoPassword(req.params.token, req.body.password);
    res.json({ msg: 'Contraseña modificada correctamente' });
};

export const obtenerPerfil = (req, res) => {
    res.send({ user: req.user });
};

export const actualizarPerfil = async (req, res) => {
    const user = await identity.actualizarPerfil(req.user._id, req.body);
    res.json({ msg: 'Datos actualizados', user });
};

export const cambiarPassword = async (req, res) => {
    await identity.cambiarPassword(req.user._id, req.body);
    res.json({ msg: 'Contraseña actualizada' });
};
