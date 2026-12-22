// "YYYY-MM-DD" -> Date local (sin desfase por zona horaria)
export const fechaLocal = (clave)=>{
    const [ y, m, d ] = clave.split('-').map(Number);
    return new Date(y, m - 1, d);
};

export const formatoDia = (clave, opciones = { day: 'numeric', month: 'short' })=>
    fechaLocal(clave).toLocaleDateString('es-ES', opciones).replace('.', '');

export const zonaHoraria = ()=>{
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; }
};
