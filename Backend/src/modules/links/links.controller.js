import * as links from './links.service.js';

// Solo traduce HTTP <-> servicio. Los errores los responde el errorHandler central.

// Dominio por el que llegó la petición: es el de los enlaces cortos
const contexto = (req) => ({ hostPropio: req.hostname });

export const crear = async (req, res) => {
    res.json(await links.crear(req.user._id, req.body, contexto(req)));
};

export const obtener = async (req, res) => {
    res.json(await links.obtener(req.params.id, req.user._id));
};

export const actualizar = async (req, res) => {
    res.json(await links.actualizar(req.params.id, req.user._id, req.body, contexto(req)));
};

export const eliminar = async (req, res) => {
    await links.eliminar(req.params.id, req.user._id);
    res.json({ msg: 'Url eliminado correctamente' });
};

export const listar = async (req, res) => {
    res.json(await links.listar(req.user._id, req.query));
};

export const crearPublica = async (req, res) => {
    const shortUrl = await links.crearPublica(req.body.urlDestino, contexto(req));
    res.status(201).json({ shortUrl });
};
