// Catálogo de eventos: el contrato entre módulos.
// Quien publica y quien escucha solo comparten estos nombres y la forma de los datos.

export const EVENTOS = Object.freeze({
    // identity -> { nombres, apellidos, correo, token }
    //   token va en claro solo para el email; en la base de datos se guarda su hash
    USUARIO_REGISTRADO: 'identity.usuario_registrado',

    // identity -> { nombres, apellidos, correo }
    //   alguien intentó registrarse con el correo de una cuenta ya confirmada
    CUENTA_EXISTENTE: 'identity.cuenta_existente',

    // identity -> { nombres, apellidos, correo, token }
    RECUPERACION_SOLICITADA: 'identity.recuperacion_solicitada',

    // links -> { linkId, ownerId }
    //   el enlace ya no existe: analytics borra sus visitas
    LINK_ELIMINADO: 'links.link_eliminado',

    // redirect -> { linkId, ownerId, fecha, referer }
    //   ownerId es null en los enlaces públicos; referer es solo el dominio de origen o null
    LINK_VISITADO: 'redirect.link_visitado',
});
