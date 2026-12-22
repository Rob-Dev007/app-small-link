import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import UrlContext from '../context/UrlProvider';
import Notificaciones from './ui/Notificaciones';
import LinkCard from './LinkCard';

const url = {
    _id: 'l1', shortUrlId: 'abc123', customUrl: 'promo', clicks: 3,
    urlDestino: 'https://www.example.com/oferta', descripcion: 'Oferta de invierno',
    createdAt: '2026-12-01T10:00:00.000Z',
};

const montar = (props = {})=>{
    const eliminarUrl = vi.fn().mockResolvedValue();
    const onEditar = vi.fn();
    render(
        <UrlContext.Provider value={{ eliminarUrl }}>
            <MemoryRouter>
                <LinkCard url={ url } onEditar={ onEditar } maxClics={ 6 } { ...props } />
                <Notificaciones />
            </MemoryRouter>
        </UrlContext.Provider>
    );
    return { eliminarUrl, onEditar, user: userEvent.setup() };
};

// La tarjeta tiene una fila de acciones para escritorio y otra para móvil: basta con la primera
const primero = (nombre)=> screen.getAllByRole('button', { name: nombre })[0];

describe('<LinkCard />', ()=>{
    it('muestra el alias, el destino y enlaza a las estadísticas', ()=>{
        montar();
        expect(screen.getByRole('link', { name: '/promo' })).toHaveAttribute('href', 'https://api.test/promo');
        expect(screen.getByText('Oferta de invierno')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Ver estadísticas de /promo: 3 clics' }))
            .toHaveAttribute('href', '/dashboard/estadisticas?enlace=l1');
    });

    it('Editar entrega el enlace al formulario', async ()=>{
        const { user, onEditar } = montar();
        await user.click(primero('Editar enlace'));
        expect(onEditar).toHaveBeenCalledWith(url);
    });

    it('Eliminar pide confirmación y solo borra si se acepta', async ()=>{
        const { user, eliminarUrl } = montar();

        await user.click(primero('Eliminar enlace'));
        const dialogo = screen.getByRole('alertdialog', { name: '¿Eliminar este enlace?' });
        await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
        expect(eliminarUrl).not.toHaveBeenCalled();

        await user.click(primero('Eliminar enlace'));
        await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
        expect(eliminarUrl).toHaveBeenCalledWith('l1');
        expect(await screen.findByText('Enlace eliminado')).toBeInTheDocument();
    });

    it('si el backend falla al eliminar, muestra su mensaje', async ()=>{
        const { user, eliminarUrl } = montar();
        eliminarUrl.mockRejectedValue({ response: { data: { msg: 'Enlace no encontrado' } } });
        await user.click(primero('Eliminar enlace'));
        await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('Enlace no encontrado');
    });

    // Regresión: en tablets táctiles las acciones no se veían porque dependían del hover
    it('las acciones solo se ocultan hasta el hover en dispositivos con ratón', ()=>{
        montar();
        const acciones = primero('Editar enlace').parentElement;
        expect(acciones.className).toContain('[@media(hover:hover)]:sm:opacity-0');
        expect(acciones.className.split(/\s+/)).not.toContain('sm:opacity-0');
    });

    it('en modo demo no ejecuta ninguna acción', async ()=>{
        const { user, onEditar } = montar({ demo: true });
        // La tarjeta demo está oculta para lectores de pantalla
        await user.click(screen.getAllByRole('button', { name: 'Editar enlace', hidden: true })[0]);
        await user.click(screen.getAllByRole('button', { name: 'Eliminar enlace', hidden: true })[0]);
        expect(onEditar).not.toHaveBeenCalled();
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
});
