import mongoose from 'mongoose';
import Visita from './visita.model.js';

export const registrar = (datos) => Visita.create(datos);

export const eliminarDeEnlace = (linkId) => Visita.deleteMany({ linkId });

// Clics por día (en la zona horaria del usuario) y sitios de origen de un enlace.
// Filtra también por ownerId: un enlace ajeno devuelve vacío, sin revelar si existe.
export const agregadoDeEnlace = async ({ linkId, ownerId, desde, zonaHoraria, maxSitios }) => {
    const filtro = {
        linkId: new mongoose.Types.ObjectId(linkId),
        ownerId: new mongoose.Types.ObjectId(ownerId),
        fecha: { $gte: desde },
    };

    const [resultado] = await Visita.aggregate([
        { $match: filtro },
        {
            $facet: {
                porDia: [
                    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$fecha', timezone: zonaHoraria } }, clics: { $sum: 1 } } },
                ],
                sitios: [
                    { $group: { _id: '$referer', clics: { $sum: 1 } } },
                    { $sort: { clics: -1, _id: 1 } },
                    { $limit: maxSitios },
                ],
            },
        },
    ]);

    return resultado;
};
