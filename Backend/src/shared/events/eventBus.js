// Bus de eventos en memoria para comunicar módulos sin que se importen entre sí.
//
// - publicar() no espera a los suscriptores: se ejecutan en segundo plano.
//   Así, por ejemplo, la redirección responde sin esperar a que se guarde el clic.
// - Si un suscriptor falla, se registra el error y no afecta a la petición
//   ni a los demás suscriptores.
//
// Si algún día hace falta repartir el trabajo entre varios procesos, este archivo
// es el único que cambiaría (por ejemplo, a una cola en Redis).

const suscriptores = new Map(); // evento -> Set de handlers
const pendientes = new Set();   // promesas en curso (para los tests y el apagado)

export const suscribir = (evento, handler) => {
    if (!suscriptores.has(evento)) suscriptores.set(evento, new Set());
    suscriptores.get(evento).add(handler);
    return () => suscriptores.get(evento).delete(handler);
};

export const publicar = (evento, datos) => {
    for (const handler of suscriptores.get(evento) ?? []) {
        const tarea = new Promise((resolve) => setImmediate(resolve))
            .then(() => handler(datos))
            // El error completo: con su traza y su causa (p. ej. el fallo real del proveedor de email)
            .catch((error) => console.error(`Error en un suscriptor de "${evento}":`, error))
            .finally(() => pendientes.delete(tarea));
        pendientes.add(tarea);
    }
};

// Espera a que terminen todos los suscriptores en curso
export const esperarPendientes = async () => {
    while (pendientes.size > 0) {
        await Promise.all([...pendientes]);
    }
};
