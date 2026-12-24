import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import NoEncontrada from '../paginas/NoEncontrada';

const Rompe = ()=>{ throw new Error('fallo al renderizar'); };

describe('<ErrorBoundary />', ()=>{
    it('un error al renderizar muestra un aviso con salida, no una página en blanco', ()=>{
        vi.spyOn(console, 'error').mockImplementation(()=>{});
        render(<ErrorBoundary><Rompe /></ErrorBoundary>);

        expect(screen.getByRole('alert')).toHaveTextContent('Algo ha fallado');
        expect(screen.getByRole('button', { name: 'Recargar la página' })).toBeInTheDocument();
        vi.restoreAllMocks();
    });

    it('sin errores muestra el contenido normal', ()=>{
        render(<ErrorBoundary><p>todo bien</p></ErrorBoundary>);
        expect(screen.getByText('todo bien')).toBeInTheDocument();
    });
});

describe('<NoEncontrada />', ()=>{
    it('una dirección inexistente muestra la página 404 con enlace al inicio', ()=>{
        render(
            <MemoryRouter initialEntries={ ['/no-existe'] }>
                <Routes><Route path="*" element={ <NoEncontrada /> } /></Routes>
            </MemoryRouter>,
        );
        expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Volver al inicio/ })).toHaveAttribute('href', '/');
    });
});
