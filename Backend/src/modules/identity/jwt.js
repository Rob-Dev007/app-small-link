import jwt from 'jsonwebtoken';

export const generarJWT = (id)=>{
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn : '30d'
    })
};

// Lanza un error si el token es inválido o caducó
export const verificarJWT = (token) => jwt.verify(token, process.env.JWT_SECRET);
