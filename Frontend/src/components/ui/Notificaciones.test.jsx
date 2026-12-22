import { describe, it, expect, vi } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Notificaciones from './Notificaciones';
import { toast, confirmDelete } from '../../helpers/toast';

describe('<Notificaciones />', ()=>{
    it('muestra un aviso y lo anuncia a lectores de pantalla', ()=>{
        render(<Notificaciones />);
        act(()=>{ toast({ icon: 'success', title: 'Enlace creado', text: 'Ya puedes compartirlo' }); });
        expect(screen.getByRole('status')).toHaveTextContent('Enlace creado');
        expect(screen.getByText('Ya puedes compartirlo')).toBeInTheDocument();
    });

    it('los errores usan role="alert"', ()=>{
        render(<Notificaciones />);
        act(()=>{ toast({ icon: 'error', title: 'Algo falló' }); });
        expect(screen.getByRole('alert')).toHaveTextContent('Algo falló');
    });

    it('el aviso se cierra solo al acabar su duración', ()=>{
        vi.useFakeTimers();
        render(<Notificaciones />);
        act(()=>{ toast({ title: 'Temporal', duracion: 1000 }); });
        expect(screen.getByText('Temporal')).toBeInTheDocument();
        act(()=>{ vi.advanceTimersByTime(1000 + 200); });
        expect(screen.queryByText('Temporal')).not.toBeInTheDocument();
    });

    it('con el ratón encima el aviso no se cierra', ()=>{
        vi.useFakeTimers();
        render(<Notificaciones />);
        act(()=>{ toast({ title: 'Pausado', duracion: 1000 }); });
        fireEvent.mouseEnter(screen.getByRole('status'));
        act(()=>{ vi.advanceTimersByTime(5000); });
        expect(screen.getByText('Pausado')).toBeInTheDocument();
    });

    it('el botón cerrar quita el aviso', async ()=>{
        const user = userEvent.setup();
        render(<Notificaciones />);
        act(()=>{ toast({ title: 'Cerrable' }); });
        await user.click(screen.getByRole('button', { name: 'Cerrar notificación' }));
        await vi.waitFor(()=> expect(screen.queryByText('Cerrable')).not.toBeInTheDocument());
    });

    it('la confirmación pone el foco en Cancelar y confirma con el botón', async ()=>{
        const user = userEvent.setup();
        render(<Notificaciones />);
        let promesa;
        act(()=>{ promesa = confirmDelete({ title: '¿Eliminar enlace?', text: 'No se puede deshacer' }); });

        const dialogo = screen.getByRole('alertdialog', { name: '¿Eliminar enlace?' });
        expect(dialogo).toHaveAccessibleDescription('No se puede deshacer');
        expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();

        await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
        await expect(promesa).resolves.toEqual({ isConfirmed: true });
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('Escape cancela la confirmación', async ()=>{
        const user = userEvent.setup();
        render(<Notificaciones />);
        let promesa;
        act(()=>{ promesa = confirmDelete({ title: '¿Eliminar?' }); });
        await user.keyboard('{Escape}');
        await expect(promesa).resolves.toEqual({ isConfirmed: false });
    });
});
