import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

// La CSP solo permite el script en línea de index.html (el que aplica el tema) por su hash.
// Si alguien lo edita sin actualizar vercel.json, el navegador lo bloquearía en producción
// y volvería el parpadeo claro/oscuro: este test lo detecta antes.
const raiz = resolve(__dirname, '../..');
const vercel = JSON.parse(readFileSync(resolve(raiz, 'vercel.json'), 'utf8'));
const html = readFileSync(resolve(raiz, 'index.html'), 'utf8');

const cabecera = (nombre) => vercel.headers
    .flatMap((regla) => regla.headers)
    .find((h) => h.key === nombre)?.value;

describe('vercel.json', () => {
    const csp = cabecera('Content-Security-Policy');

    it('la CSP incluye el hash de cada script en línea de index.html', () => {
        const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
        expect(scripts.length).toBeGreaterThan(0);
        for (const codigo of scripts) {
            const hash = createHash('sha256').update(codigo).digest('base64');
            expect(csp).toContain(`'sha256-${hash}'`);
        }
    });

    it('no permite scripts en línea arbitrarios ni que otra web nos meta en un iframe', () => {
        const scriptSrc = csp.match(/script-src ([^;]+)/)[1];
        expect(scriptSrc).not.toContain("'unsafe-inline'");
        expect(scriptSrc).not.toContain("'unsafe-eval'");
        expect(csp).toContain("frame-ancestors 'none'");
        expect(cabecera('X-Content-Type-Options')).toBe('nosniff');
    });

    it('mantiene la reescritura de la SPA (las rutas profundas no dan 404)', () => {
        expect(vercel.rewrites).toEqual([{ source: '/(.*)', destination: '/index.html' }]);
    });
});
