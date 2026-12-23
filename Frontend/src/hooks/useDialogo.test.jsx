import { describe, it, expect, vi } from 'vitest';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import useDialogo from './useDialogo';
import UseAuth from './UseAuth';
import UseTheme from './UseTheme';
import useUrl from './useUrl';

const Dialogo = ({ onClose })=>{
    const ref = useRef(null);
    useDialogo(ref, { onClose });
    return createPortal(
        <div ref={ ref } tabIndex={ -1 } role="dialog" aria-modal="true" aria-label="Prueba">
            <button>Primero</button>
            <button>Último</button>
        </div>,
        document.body,
    );
};

const Pagina = ()=>{
    const [ abierto, setAbierto ] = useState(false);
    return (
        <>
            <button onClick={ ()=> setAbierto(true) }>Abrir</button>
            <button>Fondo</button>
            { abierto && <Dialogo onClose={ ()=> setAbierto(false) } /> }
        </>
    );
};

// Monta la página dentro de un #root, como en la app real
const montar = ()=>{
    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);
    const vista = render(<Pagina />, { container: root });
    return { root, ...vista };
};

describe('useDialogo', ()=>{
    it('lleva el foco al diálogo, lo atrapa con Tab y deja el fondo inerte', async ()=>{
        const usuario = userEvent.setup();
        const { root, unmount } = montar();

        await usuario.click(screen.getByText('Abrir'));
        expect(screen.getByText('Primero')).toHaveFocus();
        expect(root.inert).toBe(true);
        expect(document.body.style.overflow).toBe('hidden');

        await usuario.tab();
        expect(screen.getByText('Último')).toHaveFocus();
        await usuario.tab(); // vuelve al principio en vez de salir al fondo
        expect(screen.getByText('Primero')).toHaveFocus();
        await usuario.tab({ shift: true });
        expect(screen.getByText('Último')).toHaveFocus();

        unmount(); root.remove();
    });

    it('Escape cierra, el fondo vuelve a ser usable y el foco regresa al botón que lo abrió', async ()=>{
        const usuario = userEvent.setup();
        const { root, unmount } = montar();

        await usuario.click(screen.getByText('Abrir'));
        await usuario.keyboard('{Escape}');

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(root.inert).toBe(false);
        expect(document.body.style.overflow).toBe('');
        expect(screen.getByText('Abrir')).toHaveFocus();

        unmount(); root.remove();
    });
});

describe('Hooks de contexto', ()=>{
    it.each([
        ['UseAuth', UseAuth, 'AuthProvider'],
        ['UseTheme', UseTheme, 'ThemeProvider'],
        ['useUrl', useUrl, 'UrlProvider'],
    ])('%s fuera de su proveedor da un error claro', (nombre, hook, proveedor)=>{
        vi.spyOn(console, 'error').mockImplementation(()=>{});
        const Sonda = ()=>{ hook(); return null; };
        expect(()=> render(<Sonda />)).toThrow(`${nombre} debe usarse dentro de <${proveedor}>`);
        vi.restoreAllMocks();
    });
});
