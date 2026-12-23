import { nanoid } from 'nanoid';
import AppError from '../../shared/errors/AppError.js';
import escapeRegex from '../../shared/validation/escapeRegex.js';
import * as urls from './url.repository.js';

const UN_DIA_MS = 24 * 60 * 60 * 1000;
const ALIAS_OCUPADO = 'Ese alias ya está en uso, prueba con otro';

// Código corto que no coincida con ningún alias ni código existente
const codigoLibre = async () => {
    for (let intento = 0; intento < 5; intento++) {
        const codigo = nanoid(8);
        if (!(await urls.codigoEnUso(codigo))) return codigo;
    }
    throw new AppError(503, 'No se pudo generar el enlace, inténtalo de nuevo');
};

// Carga una URL y comprueba que pertenece al usuario
const urlDelUsuario = async (id, userId) => {
    const url = await urls.buscarPorId(id);
    if (!url) {
        throw new AppError(404, 'No encontrado');
    }
    // Las URLs públicas no tienen dueño (userId null): nadie puede gestionarlas
    if (url.userId?.toString() !== userId.toString()) {
        throw new AppError(403, 'Acción no permitida');
    }
    return url;
};

export const crear = async (userId, { urlDestino, customUrl, descripcion }) => {
    // Comprueba también los códigos generados: si no, un alias igual al código
    // de otro enlace secuestraría su redirección
    if (customUrl && await urls.codigoEnUso(customUrl)) {
        throw new AppError(409, ALIAS_OCUPADO);
    }

    if (await urls.buscarDuplicado({ urlDestino, customUrl, userId })) {
        throw new AppError(409, 'Url ya existe');
    }

    const datos = { urlDestino, userId, isPublic: false, descripcion, shortUrlId: await codigoLibre() };
    if (customUrl && customUrl.trim() !== '') {
        datos.customUrl = customUrl.trim();
    }
    return urls.crear(datos);
};

export const obtener = (id, userId) => urlDelUsuario(id, userId);

export const actualizar = async (id, userId, cambios) => {
    const url = await urlDelUsuario(id, userId);

    if (cambios.customUrl && cambios.customUrl !== url.customUrl && await urls.codigoEnUso(cambios.customUrl, url._id)) {
        throw new AppError(409, ALIAS_OCUPADO);
    }

    url.urlDestino = cambios.urlDestino || url.urlDestino;
    url.customUrl = cambios.customUrl || url.customUrl;
    url.descripcion = cambios.descripcion || url.descripcion;

    return urls.guardar(url); // alias repetido -> 409 desde el errorHandler
};

export const eliminar = async (id, userId) => {
    const url = await urlDelUsuario(id, userId);
    await urls.eliminar(url);
};

export const listar = async (userId, { search, page, limit }) => {
    const filtro = { userId };
    if (search && search.trim() !== '') {
        filtro.$or = [{ customUrl: { $regex: escapeRegex(search.trim().slice(0, 100)), $options: 'i' } }];
    }

    const [total, resumen] = await Promise.all([urls.contar(filtro), urls.resumen(userId)]);
    const totalPages = Math.ceil(total / limit);
    const currentPage = Math.min(page, totalPages || 1);
    const skip = (currentPage - 1) * limit;

    return {
        urls: await urls.listar(filtro, { skip, limit }),
        total,
        totalPages,
        currentPage,
        hasPrevPage: currentPage > 1,
        hasNextPage: currentPage < totalPages,
        pageSize: limit,
        resumen,
    };
};

// Acortador sin login: el enlace caduca en 24 horas
export const crearPublica = async (urlDestino) => {
    const url = await urls.crear({
        urlDestino,
        shortUrlId: await codigoLibre(),
        isPublic: true,
        userId: null,
        expiresAt: new Date(Date.now() + UN_DIA_MS),
    });
    return url.shortUrlId;
};

// Resuelve un código corto o alias. No cuenta el clic: eso ocurre al recibir
// el evento LINK_VISITADO, para que la redirección no espere a la escritura.
export const resolverEnlace = async (codigo) => {
    const url = await urls.buscarPorCodigo(codigo);
    if (!url) {
        throw new AppError(404, 'No existe url disponible');
    }
    if (url.expiresAt && url.expiresAt < Date.now()) {
        throw new AppError(410, 'Este enlace ha expirado');
    }
    return { linkId: url._id, ownerId: url.userId ?? null, urlDestino: url.urlDestino };
};

export const sumarClic = (linkId) => urls.sumarClic(linkId);
