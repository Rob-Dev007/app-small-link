import jwt from 'jsonwebtoken';

const ALGORITMO = 'HS256';

// v = tokenVersion del usuario: al cambiar la contraseña aumenta y los JWT anteriores dejan de valer
export const generarJWT = ({ id, tokenVersion = 0 }) =>
    jwt.sign({ id, v: tokenVersion }, process.env.JWT_SECRET, { algorithm: ALGORITMO, expiresIn: '30d' });

// Lanza un error si el token es inválido, caducó o usa otro algoritmo
export const verificarJWT = (token) => jwt.verify(token, process.env.JWT_SECRET, { algorithms: [ALGORITMO] });
