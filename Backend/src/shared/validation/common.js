import { z } from 'zod';
import mongoose from 'mongoose';
import checkUrl from './checkUrl.js';

export const correo = z
    .string({ error: 'El correo es obligatorio' })
    .trim()
    .toLowerCase() // Ana@Correo.com y ana@correo.com son la misma cuenta
    .pipe(z.email({ error: 'El correo no es válido' }).max(254));

// bcrypt solo usa los primeros 72 bytes
export const passwordNuevo = z
    .string({ error: 'La contraseña es obligatoria' })
    .min(8, { error: 'La contraseña debe tener al menos 8 caracteres' })
    .max(72, { error: 'La contraseña no puede superar 72 caracteres' });

export const objectId = z
    .string()
    .refine((id) => mongoose.Types.ObjectId.isValid(id), { error: 'El id proporcionado no es válido' });

export const urlHttp = z
    .string({ error: 'Url es incorrecta' })
    .trim()
    .max(2048, { error: 'La url es demasiado larga' })
    .refine(checkUrl, { error: 'Url es incorrecta' });
