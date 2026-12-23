import { isIP } from 'node:net';
import AppError from '../../shared/errors/AppError.js';

// Política de destinos: qué URLs puede tener un enlace corto.
// Todas las reglas viven aquí; el esquema de zod solo comprueba el formato (http/https).
// Se aplica al crear, editar y en el acortador público.

// Host tal como lo resuelve el navegador: sin corchetes IPv6, sin el punto final
// ("sl.example." es el mismo sitio que "sl.example") y en minúsculas.
// new URL ya normaliza mayúsculas, puertos y números (2130706433 -> 127.0.0.1).
export const hostNormalizado = (hostname) =>
    hostname.replace(/^\[|\]$/g, '').replace(/\.+$/, '').toLowerCase();

// Rangos IPv4 que no son de Internet: red local, loopback, link-local, CGNAT, "esta red"
const RANGOS_IPV4_PRIVADOS = [
    ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
    ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16],
];

const ipv4ANumero = (ip) => ip.split('.').reduce((n, octeto) => n * 256 + Number(octeto), 0);

const enRango = (ip, [base, bits]) => {
    const tamano = 2 ** (32 - bits);
    return Math.floor(ipv4ANumero(ip) / tamano) === Math.floor(ipv4ANumero(base) / tamano);
};

const ipv4Privada = (ip) => RANGOS_IPV4_PRIVADOS.some((rango) => enRango(ip, rango));

const ipv6Privada = (ip) => {
    const ipNormalizada = ip.toLowerCase();
    if (ipNormalizada === '::' || ipNormalizada === '::1') return true;
    // IPv4 escrita como IPv6 (::ffff:7f00:1 = 127.0.0.1): se comprueba la IPv4
    const mapeada = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(ipNormalizada);
    if (mapeada) {
        const [alto, bajo] = [parseInt(mapeada[1], 16), parseInt(mapeada[2], 16)];
        return ipv4Privada([alto >> 8, alto & 255, bajo >> 8, bajo & 255].join('.'));
    }
    // fc00::/7 (red local) y fe80::/10 (link-local)
    return /^f[cd]/.test(ipNormalizada) || /^fe[89ab]/.test(ipNormalizada);
};

// true si la URL apunta a la máquina del usuario o a su red local (localhost, 192.168.x.x…).
// El servidor nunca visita el destino, así que no hay SSRF; el riesgo es usar un enlace
// "de confianza" para llevar al navegador de la víctima a su router o a su intranet.
// Solo mira el texto de la URL: un dominio público que resuelva a una IP privada no se detecta.
const apuntaARedInterna = (host) => {
    if (host === 'localhost' || host.endsWith('.localhost')) return true;
    if (isIP(host) === 4) return ipv4Privada(host);
    if (isIP(host) === 6) return ipv6Privada(host);
    return false;
};

export const comprobarDestino = (urlDestino, { hostPropio } = {}) => {
    const host = hostNormalizado(new URL(urlDestino).hostname);

    if (apuntaARedInterna(host)) {
        throw new AppError(400, 'El enlace no puede apuntar a una dirección local o de red interna');
    }
    // A nuestro propio dominio = cadenas o bucles de redirección (/a -> /a -> ...)
    // que el navegador repite hasta 20 veces, sumando un clic en cada una
    if (hostPropio && host === hostNormalizado(hostPropio)) {
        throw new AppError(400, 'El enlace no puede apuntar a otro enlace corto');
    }
};
