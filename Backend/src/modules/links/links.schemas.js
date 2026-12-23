import { z } from 'zod';
import { objectId, urlHttp } from '../../shared/validation/common.js';

// Palabras que chocan con rutas del backend
const ALIAS_RESERVADOS = ['api', 'health'];

// Alias opcional: cadena vacía = sin alias (el formulario siempre lo envía)
const customUrl = z
    .string()
    .trim()
    .max(50, { error: 'El alias no puede superar 50 caracteres' })
    .refine((v) => v === '' || /^[A-Za-z0-9._-]+$/.test(v), {
        error: 'El alias solo puede tener letras, números, punto, guion y guion bajo',
    })
    .refine((v) => !ALIAS_RESERVADOS.includes(v.toLowerCase()), { error: 'Ese alias no está disponible' })
    .optional();

const descripcion = z
    .string()
    .trim()
    .max(300, { error: 'La descripción no puede superar 300 caracteres' })
    .optional();

export const crearUrlSchema = {
    body: z.object({ urlDestino: urlHttp, customUrl, descripcion }),
};

export const actualizarUrlSchema = {
    params: z.object({ id: objectId }),
    body: z.object({ urlDestino: urlHttp.optional(), customUrl, descripcion }),
};

export const idParamsSchema = {
    params: z.object({ id: objectId }),
};

export const listarUrlsSchema = {
    query: z.object({
        // Valores inválidos vuelven al valor por defecto, como hacía el controlador antes
        search: z.string().max(100).catch(''),
        page: z.coerce.number().int().min(1).catch(1),
        limit: z.coerce.number().int().min(1).max(50).catch(8),
    }),
};

export const publicShortenSchema = {
    body: z.object({ urlDestino: urlHttp }),
};
