import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';

// La CSP de vercel.json solo deja hablar con el backend que nombra en connect-src.
// Si VITE_BACKEND_URL apunta a otro (un backend nuevo, otro dominio), la web compilaría
// bien pero el navegador bloquearía todas las peticiones a la API.
// Este plugin hace fallar el build en ese caso: el despliegue no sale y la versión
// anterior sigue funcionando.

export const origenesConnectSrc = (vercel) => {
    const csp = vercel.headers.flatMap((r) => r.headers).find((h) => h.key === 'Content-Security-Policy')?.value ?? '';
    return (csp.match(/connect-src ([^;]+)/)?.[1] ?? '').trim().split(/\s+/);
};

export const comprobarCsp = () => ({
    name: 'comprobar-csp',
    apply: 'build',
    configResolved(config) {
        const env = loadEnv(config.mode, config.root, 'VITE_');
        const backend = env.VITE_BACKEND_URL ?? process.env.VITE_BACKEND_URL;
        if (!backend) throw new Error('Falta VITE_BACKEND_URL: la app no sabría a qué API llamar');

        const vercel = JSON.parse(readFileSync(resolve(config.root, 'vercel.json'), 'utf8'));
        const origen = new URL(backend).origin;
        if (!origenesConnectSrc(vercel).includes(origen)) {
            throw new Error(`La CSP de vercel.json no permite ${origen}: añádelo a connect-src o el navegador bloqueará la API`);
        }
    },
});
