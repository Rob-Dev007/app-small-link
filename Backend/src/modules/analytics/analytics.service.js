import * as visitas from './visita.repository.js';

const UN_DIA_MS = 24 * 60 * 60 * 1000;
const MAX_SITIOS = 8;

export const registrarVisita = ({ linkId, ownerId, fecha, referer }) =>
    visitas.registrar({ linkId, ownerId, fecha, referer });

// "YYYY-MM-DD" de una fecha en la zona horaria indicada
const claveDia = (fecha, zonaHoraria) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: zonaHoraria, year: 'numeric', month: '2-digit', day: '2-digit' }).format(fecha);

// Estadísticas de un enlace en los últimos `dias` días (hoy incluido).
// Los días sin clics aparecen con 0 para que la gráfica sea continua.
export const estadisticasDeEnlace = async ({ linkId, ownerId, dias, zonaHoraria, ahora = new Date() }) => {
    const claves = Array.from({ length: dias }, (_, i) =>
        claveDia(new Date(ahora.getTime() - (dias - 1 - i) * UN_DIA_MS), zonaHoraria));

    // Margen de un día extra; lo que caiga fuera del rango se descarta abajo
    const desde = new Date(ahora.getTime() - dias * UN_DIA_MS);
    const { porDia, sitios } = await visitas.agregadoDeEnlace({
        linkId, ownerId, desde, zonaHoraria, maxSitios: MAX_SITIOS,
    });

    const clicsPorDia = new Map(porDia.map((d) => [d._id, d.clics]));
    const serie = claves.map((fecha) => ({ fecha, clics: clicsPorDia.get(fecha) ?? 0 }));
    const total = serie.reduce((suma, d) => suma + d.clics, 0);

    return {
        dias: serie,
        total,
        // null = visita directa (sin referer)
        sitios: total ? sitios.map((s) => ({ sitio: s._id, clics: s.clics })) : [],
    };
};
