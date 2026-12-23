import { randomBytes, createHash } from 'node:crypto';

// Token de un solo uso para los enlaces de los emails (confirmar cuenta, recuperar contraseña).
// 256 bits del generador criptográfico del sistema: imposible de adivinar.
export const generarToken = () => randomBytes(32).toString('hex');

// En la base de datos solo se guarda el hash: si se filtra la BD, los tokens no sirven.
export const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export default generarToken;
