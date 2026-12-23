import Url from './url.model.js';

// Único archivo del módulo que habla con Mongoose.

// Alias y códigos generados comparten la misma URL pública (/codigo): un valor está
// ocupado si ya es el alias o el código de cualquier enlace (opcionalmente, salvo uno).
export const codigoEnUso = (codigo, excluirId = null) =>
    Url.exists({
        $or: [{ customUrl: codigo }, { shortUrlId: codigo }],
        ...(excluirId && { _id: { $ne: excluirId } }),
    });

export const buscarDuplicado = ({ urlDestino, customUrl, userId }) =>
    Url.findOne({ urlDestino, customUrl, userId });

export const buscarPorId = (id) => Url.findById(id);

export const crear = (datos) => Url.create(datos);

export const guardar = (url) => url.save();

export const eliminar = (url) => url.deleteOne();

export const listar = (filtro, { skip, limit }) =>
    Url.find(filtro).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();

export const contar = (filtro) => Url.countDocuments(filtro);

// Totales de todos los enlaces del usuario (sin tener en cuenta búsqueda ni página)
export const resumen = async (userId) => {
    const [r] = await Url.aggregate([
        { $match: { userId } },
        { $group: { _id: null, enlaces: { $sum: 1 }, clics: { $sum: '$clicks' }, maxClics: { $max: '$clicks' } } },
    ]);
    return { enlaces: r?.enlaces ?? 0, clics: r?.clics ?? 0, maxClics: r?.maxClics ?? 0 };
};

// Busca por código corto o alias (solo lectura: la redirección no espera escrituras)
export const buscarPorCodigo = (codigo) =>
    Url.findOne({ $or: [{ customUrl: codigo }, { shortUrlId: codigo }] })
        .select('urlDestino userId expiresAt')
        .lean();

export const sumarClic = (id) => Url.updateOne({ _id: id }, { $inc: { clicks: 1 } });
