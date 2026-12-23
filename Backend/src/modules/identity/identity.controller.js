import * as identity from './identity.service.js';

// Solo traduce HTTP <-> servicio. Los errores (AppError) los responde el errorHandler central.

export const registrar = async (req, res) => {
    await identity.registrar(req.body);
    // Mismo mensaje si el correo ya tenía cuenta: el email explica qué hacer en cada caso
    res.status(201).json({ msg: 'Revisa tu correo para continuar: te hemos enviado un enlace' });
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
    // Mismo mensaje exista o no la cuenta
    res.json({ msg: 'Si el correo está registrado, te llegará un enlace para crear una contraseña nueva. Caduca en 1 hora.' });
};

export const comprobarToken = async (req, res) => {
    await identity.comprobarToken(req.params.token);
    res.json({ msg: 'Token válido' });
};

export const nuevoPassword = async (req, res) => {
    await identity.nuevoPassword(req.params.token, req.body.password);
    res.json({ msg: 'Contraseña modificada correctamente' });
};

export const obtenerPerfil = (req, res) => {
    res.json({ user: req.user });
};

export const actualizarPerfil = async (req, res) => {
    const user = await identity.actualizarPerfil(req.user._id, req.body);
    res.json({ msg: 'Datos actualizados', user });
};

export const cambiarPassword = async (req, res) => {
    // Las demás sesiones se cierran; esta sigue con el token nuevo
    const { token } = await identity.cambiarPassword(req.user._id, req.body);
    res.json({ msg: 'Contraseña actualizada', token });
};
