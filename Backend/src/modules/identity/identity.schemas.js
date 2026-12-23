import { z } from 'zod';
import { correo, passwordNuevo } from '../../shared/validation/common.js';

const nombre = (campo) =>
    z.string({ error: `${campo} es obligatorio` })
        .trim()
        .min(1, { error: `${campo} es obligatorio` })
        .max(50, { error: `${campo} no puede superar 50 caracteres` });

// Los tokens de los emails son 32 bytes en hexadecimal
const token = z.string().regex(/^[a-f0-9]{64}$/, { error: 'El enlace no es válido' });

export const registroSchema = {
    body: z.object({
        nombres: nombre('El nombre'),
        apellidos: nombre('El apellido'),
        correo,
        password: passwordNuevo,
    }),
};

export const loginSchema = {
    body: z.object({
        correo,
        password: z.string({ error: 'La contraseña es obligatoria' })
            .min(1, { error: 'La contraseña es obligatoria' })
            .max(72),
    }),
};

export const olvidePasswordSchema = {
    body: z.object({ correo }),
};

export const tokenParamsSchema = {
    params: z.object({ token }),
};

export const actualizarPerfilSchema = {
    body: z.object({
        nombres: nombre('El nombre'),
        apellidos: nombre('El apellido'),
    }),
};

export const cambiarPasswordSchema = {
    body: z.object({
        actual: z.string({ error: 'Escribe tu contraseña actual' })
            .min(1, { error: 'Escribe tu contraseña actual' })
            .max(72),
        nueva: passwordNuevo,
    }),
};

export const nuevoPasswordSchema = {
    params: z.object({ token }),
    body: z.object({ password: passwordNuevo }),
};
