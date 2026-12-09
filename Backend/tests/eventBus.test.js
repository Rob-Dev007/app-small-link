import { describe, it, expect, vi } from 'vitest';
import { publicar, suscribir, esperarPendientes } from '../src/shared/events/eventBus.js';

describe('Bus de eventos', () => {
    it('entrega los datos a todos los suscriptores', async () => {
        const a = vi.fn();
        const b = vi.fn();
        const quitarA = suscribir('prueba.entrega', a);
        const quitarB = suscribir('prueba.entrega', b);

        publicar('prueba.entrega', { x: 1 });
        await esperarPendientes();

        expect(a).toHaveBeenCalledWith({ x: 1 });
        expect(b).toHaveBeenCalledWith({ x: 1 });
        quitarA(); quitarB();
    });

    it('publicar no espera a los suscriptores', () => {
        const lento = vi.fn();
        const quitar = suscribir('prueba.async', lento);

        publicar('prueba.async', {});

        expect(lento).not.toHaveBeenCalled(); // se ejecuta en segundo plano
        quitar();
    });

    it('si un suscriptor falla, los demás se ejecutan igualmente', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        const bueno = vi.fn();
        const quitarMalo = suscribir('prueba.fallo', () => { throw new Error('boom'); });
        const quitarBueno = suscribir('prueba.fallo', bueno);

        publicar('prueba.fallo', {});
        await esperarPendientes();

        expect(bueno).toHaveBeenCalled();
        expect(error).toHaveBeenCalled();
        quitarMalo(); quitarBueno(); error.mockRestore();
    });
});
