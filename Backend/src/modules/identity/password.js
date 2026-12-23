import bcrypt from 'bcrypt';

// Todo lo relativo al hash de contraseñas vive aquí: el modelo y el servicio lo usan,
// pero ninguno decide el algoritmo ni el coste.

// En los tests se baja (BCRYPT_COST) para que la batería no tarde minutos
const COSTE_BCRYPT = Number(process.env.BCRYPT_COST) || 12;

export const hashear = (password) => bcrypt.hash(password, COSTE_BCRYPT);

export const comparar = (password, hash) => bcrypt.compare(password, hash);

// Hash ficticio calculado al arrancar (no en la primera petición, que tardaría el doble)
const hashFicticio = hashear('cuenta-inexistente');

// Cuando el correo no existe se compara igualmente contra el hash ficticio:
// la respuesta tarda lo mismo y el tiempo no revela qué correos están registrados.
export const simularComprobacion = async (password) => {
    await comparar(password, await hashFicticio);
    return false;
};
