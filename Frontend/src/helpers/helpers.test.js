import { describe, it, expect } from 'vitest';
import { normalizarAlias, aliasFinal } from './aliasUrl';
import checkUrl from './checkUrl';
import { fechaLocal, formatoDia } from './fechas';
import { nombreArchivo, geometriaQr, svgQr } from './qr';
import { codigoDe, enlaceCortoDe } from './enlaceCorto';

describe('alias', ()=>{
    it('convierte espacios, símbolos y tildes en un alias válido', ()=>{
        expect(aliasFinal('Chat GPT mejora UX-UI(editado)')).toBe('Chat-GPT-mejora-UX-UI-editado');
        expect(aliasFinal('Promoción de año')).toBe('Promocion-de-ano');
    });

    it('mientras se escribe conserva el guion final, al enviar lo quita', ()=>{
        expect(normalizarAlias('mi enlace ')).toBe('mi-enlace-');
        expect(aliasFinal('mi enlace .')).toBe('mi-enlace');
    });

    it('no empieza por guion, no repite guiones y tiene como mucho 50 caracteres', ()=>{
        expect(normalizarAlias('  --hola   mundo')).toBe('hola-mundo');
        expect(normalizarAlias('a'.repeat(80))).toHaveLength(50);
    });
});

describe('checkUrl', ()=>{
    it('acepta enlaces http y https', ()=>{
        expect(checkUrl('https://example.com/ruta?x=1')).toBe(true);
        expect(checkUrl('  http://example.com  ')).toBe(true);
    });

    it('rechaza otros protocolos y textos que no son enlaces', ()=>{
        expect(checkUrl('javascript:alert(1)')).toBe(false);
        expect(checkUrl('ftp://example.com')).toBe(false);
        expect(checkUrl('example.com')).toBe(false);
        expect(checkUrl('')).toBe(false);
    });
});

describe('fechas', ()=>{
    it('interpreta "YYYY-MM-DD" como fecha local, sin desfase de zona horaria', ()=>{
        const d = fechaLocal('2026-03-01');
        expect([ d.getFullYear(), d.getMonth(), d.getDate() ]).toEqual([ 2026, 2, 1 ]);
    });

    it('formatea el día en español sin punto de abreviatura', ()=>{
        expect(formatoDia('2026-12-22')).toMatch(/^22 dic$/);
    });
});

describe('qr', ()=>{
    it('genera un nombre de archivo seguro', ()=>{
        expect(nombreArchivo('mi-enlace', 'png')).toBe('qr-mi-enlace.png');
        expect(nombreArchivo('../<script>', 'svg')).toBe('qr-..script.svg');
        expect(nombreArchivo('', 'png')).toBe('qr-enlace.png');
    });

    it('usa el alias si existe y si no el código corto', ()=>{
        expect(enlaceCortoDe({ customUrl: 'promo', shortUrlId: 'abc123' })).toBe('https://api.test/promo');
        expect(enlaceCortoDe({ shortUrlId: 'abc123' })).toBe('https://api.test/abc123');
        // También acepta el código directamente (el acortador de la home solo tiene el código)
        expect(enlaceCortoDe('xyz')).toBe('https://api.test/xyz');
        expect(enlaceCortoDe(null)).toBe('');
        expect(codigoDe({ customUrl: '', shortUrlId: 'abc123' })).toBe('abc123');
    });

    it('incluye el margen de 4 módulos alrededor del código', ()=>{
        const { lado, matriz } = geometriaQr('https://api.test/promo');
        expect(lado).toBe(matriz.tam + 8);
        expect(svgQr('https://api.test/promo')).toContain(`viewBox="0 0 ${lado} ${lado}"`);
    });
});
