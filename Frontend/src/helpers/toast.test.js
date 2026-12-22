import { describe, it, expect, vi } from 'vitest';
import { toast, cerrarToast, confirmDelete, suscribirNotificaciones } from './toast';

const ultimoEstado = ()=>{
    let estado;
    const baja = suscribirNotificaciones((e)=>{ estado = e; });
    baja();
    return estado;
};

describe('store de notificaciones', ()=>{
    it('muestra como mucho 3 avisos, los más recientes', ()=>{
        [ 'uno', 'dos', 'tres', 'cuatro' ].forEach((title)=> toast({ title }));
        expect(ultimoEstado().toasts.map((t)=> t.title)).toEqual([ 'dos', 'tres', 'cuatro' ]);
        ultimoEstado().toasts.forEach((t)=> cerrarToast(t.id));
        expect(ultimoEstado().toasts).toEqual([]);
    });

    it('avisa a los suscriptores y deja de hacerlo al darse de baja', ()=>{
        const fn = vi.fn();
        const baja = suscribirNotificaciones(fn);
        const id = toast({ icon: 'success', title: 'Hecho' });
        expect(fn).toHaveBeenLastCalledWith(expect.objectContaining({
            toasts: [ expect.objectContaining({ id, icon: 'success', title: 'Hecho', duracion: 4000 }) ],
        }));
        baja();
        fn.mockClear();
        cerrarToast(id);
        expect(fn).not.toHaveBeenCalled();
    });

    it('confirmDelete resuelve { isConfirmed } con la respuesta del usuario', async ()=>{
        const promesa = confirmDelete({ title: '¿Eliminar?' });
        const { confirmacion } = ultimoEstado();
        expect(confirmacion).toMatchObject({ title: '¿Eliminar?', confirmText: 'Sí, eliminar', cancelText: 'Cancelar' });
        confirmacion.resolver(true);
        await expect(promesa).resolves.toEqual({ isConfirmed: true });
        expect(ultimoEstado().confirmacion).toBeNull();
    });

    it('abrir una confirmación nueva cancela la anterior', async ()=>{
        const primera = confirmDelete({ title: 'Primera' });
        const segunda = confirmDelete({ title: 'Segunda' });
        await expect(primera).resolves.toEqual({ isConfirmed: false });
        ultimoEstado().confirmacion.resolver(false);
        await expect(segunda).resolves.toEqual({ isConfirmed: false });
    });
});
