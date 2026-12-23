import { nanoid } from 'nanoid';
import AppError from '../../shared/errors/AppError.js';
import escapeRegex from '../../shared/validation/escapeRegex.js';
import * as urls from './url.repository.js';
import { comprobarDestino } from './destino.js';
import { publicar } from '../../shared/events/eventBus.js';
import { EVENTOS } from '../../shared/events/eventos.js';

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

// La comprobación previa (codigoEnUso) da un buen mensaje en el caso normal, pero entre
// comprobar y guardar otra petición puede quedarse el mismo alias. El índice único lo
// impide; aquí se traduce ese error al mismo mensaje en vez del genérico del errorHandler.
const guardarConAliasUnico = async (operacion) => {
    try {
        return await operacion();
    } catch (error) {
        if (error.code === 11000 && error.keyPattern?.customUrl) {
            throw new AppError(409, ALIAS_OCUPADO);
        }
        throw error;
    }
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

export const crear = async (userId, { urlDestino, customUrl, descripcion }, { hostPropio } = {}) => {
    comprobarDestino(urlDestino, { hostPropio });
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
    return guardarConAliasUnico(() => urls.crear(datos));
};

export const obtener = (id, userId) => urlDelUsuario(id, userId);

// Solo cambia los campos que llegan. Una cadena vacía borra el alias o la descripción
// (el formulario envía "" al vaciar el campo); urlDestino no se puede vaciar.
export const actualizar = async (id, userId, cambios, { hostPropio } = {}) => {
    const url = await urlDelUsuario(id, userId);
    const { urlDestino, customUrl, descripcion } = cambios;
    if (urlDestino !== undefined) comprobarDestino(urlDestino, { hostPropio });

    if (urlDestino !== undefined) url.urlDestino = urlDestino;

    if (customUrl !== undefined) {
        const alias = customUrl.trim();
        if (alias && alias !== url.customUrl && await urls.codigoEnUso(alias, url._id)) {
            throw new AppError(409, ALIAS_OCUPADO);
        }
        // undefined quita el campo: el índice único sparse admite varios enlaces sin alias
        url.customUrl = alias || undefined;
    }

    if (descripcion !== undefined) url.descripcion = descripcion;

    return guardarConAliasUnico(() => urls.guardar(url));
};

export const eliminar = async (id, userId) => {
    const url = await urlDelUsuario(id, userId);
    await urls.eliminar(url);
    // analytics borra sus visitas: links no conoce esa colección
    publicar(EVENTOS.LINK_ELIMINADO, { linkId: url._id, ownerId: url.userId });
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
export const crearPublica = async (urlDestino, { hostPropio } = {}) => {
    comprobarDestino(urlDestino, { hostPropio });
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
