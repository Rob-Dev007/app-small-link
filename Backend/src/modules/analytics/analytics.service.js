import * as visitas from './visita.repository.js';

const UN_DIA_MS = 24 * 60 * 60 * 1000;
const MAX_SITIOS = 8;

export const registrarVisita = ({ linkId, ownerId, fecha, referer }) =>
    visitas.registrar({ linkId, ownerId, fecha, referer });

export const eliminarVisitasDeEnlace = ({ linkId }) => visitas.eliminarDeEnlace(linkId);

// "YYYY-MM-DD" de una fecha en la zona horaria indicada
const claveDia = (fecha, zonaHoraria) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: zonaHoraria, year: 'numeric', month: '2-digit', day: '2-digit' }).format(fecha);

// Los `dias` días de calendario que terminan en `hoy` ("YYYY-MM-DD"), del más antiguo al más nuevo.
// Se cuenta con fechas de calendario (en UTC, donde todos los días duran 24 h) y no restando
// 24 h al instante actual: con el cambio de horario un día dura 23 o 25 h y se saltaría o repetiría un día.
const diasHasta = (hoy, dias) => {
    const [anio, mes, dia] = hoy.split('-').map(Number);
    return Array.from({ length: dias }, (_, i) =>
        new Date(Date.UTC(anio, mes - 1, dia - (dias - 1 - i))).toISOString().slice(0, 10));
};

// Estadísticas de un enlace en los últimos `dias` días (hoy incluido).
// Los días sin clics aparecen con 0 para que la gráfica sea continua.
export const estadisticasDeEnlace = async ({ linkId, ownerId, dias, zonaHoraria, ahora = new Date() }) => {
    const claves = diasHasta(claveDia(ahora, zonaHoraria), dias);

    // Margen de un día extra (cubre el cambio de horario); lo que caiga fuera del rango se descarta abajo
    const desde = new Date(ahora.getTime() - (dias + 1) * UN_DIA_MS);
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
