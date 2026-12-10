import Url from './url.model.js';

// Único archivo del módulo que habla con Mongoose.

export const buscarPorAlias = (customUrl) => Url.findOne({ customUrl });

export const buscarDuplicado = ({ urlDestino, customUrl, userId }) =>
    Url.findOne({ urlDestino, customUrl, userId });

export const buscarPorId = (id) => Url.findById(id);

export const crear = (datos) => Url.create(datos);

export const guardar = (url) => url.save();

export const eliminar = (url) => url.deleteOne();

export const listar = (filtro, { skip, limit }) =>
    Url.find(filtro).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();

export const contar = (filtro) => Url.countDocuments(filtro);

// Busca por código corto o alias y suma un clic en la misma operación
export const resolverYContarClic = (codigo) =>
    Url.findOneAndUpdate(
        { $or: [{ customUrl: codigo }, { shortUrlId: codigo }] },
        { $inc: { clicks: 1 } },
        { returnDocument: 'after' }
    );
