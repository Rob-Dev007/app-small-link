import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

// Regla del monolito modular: desde fuera de un módulo solo se importa su index.js.
// Los archivos internos (servicios, repositorios, modelos) son privados del módulo.
// Excepción: los tests pueden usar los modelos para preparar datos.

const raiz = path.resolve(import.meta.dirname, '..');
const modulos = path.join(raiz, 'src', 'modules');
const IGNORAR = new Set(['node_modules', 'tests', '.git']);

const archivosJs = (dir) => readdirSync(dir).flatMap((nombre) => {
    if (IGNORAR.has(nombre)) return [];
    const ruta = path.join(dir, nombre);
    if (statSync(ruta).isDirectory()) return archivosJs(ruta);
    return nombre.endsWith('.js') ? [ruta] : [];
});

const moduloDe = (ruta) => {
    const rel = path.relative(modulos, ruta);
    return rel.startsWith('..') ? null : rel.split(path.sep)[0];
};

describe('Arquitectura', () => {
    it('ningún archivo importa archivos internos de otro módulo', () => {
        const violaciones = [];

        for (const archivo of archivosJs(raiz)) {
            const origen = moduloDe(archivo);
            const codigo = readFileSync(archivo, 'utf8');

            for (const [, importado] of codigo.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
                const destino = path.resolve(path.dirname(archivo), importado);
                const moduloDestino = moduloDe(destino);

                if (!moduloDestino || moduloDestino === origen) continue;

                const esIndex = destino === path.join(modulos, moduloDestino, 'index.js');
                if (!esIndex) {
                    violaciones.push(`${path.relative(raiz, archivo)} -> ${importado}`);
                }
            }
        }

        expect(violaciones).toEqual([]);
    });
});
