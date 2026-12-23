import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Suspense } from 'react';
import { render, screen } from '@testing-library/react';
import ErrorBoundary from '../components/ErrorBoundary';
import { lazyConRecarga } from './lazyConRecarga';

const recargar = vi.fn();

beforeEach(()=>{
    sessionStorage.clear();
    recargar.mockReset();
    vi.stubGlobal('location', { ...window.location, reload: recargar });
});

const montar = (Pagina)=> render(
    <ErrorBoundary>
        <Suspense fallback={ <p>cargando</p> }><Pagina /></Suspense>
    </ErrorBoundary>,
);

describe('lazyConRecarga', ()=>{
    it('carga la página normalmente', async ()=>{
        const Pagina = lazyConRecarga(async ()=> ({ default: ()=> <p>página nueva</p> }));
        montar(Pagina);
        expect(await screen.findByText('página nueva')).toBeInTheDocument();
        expect(recargar).not.toHaveBeenCalled();
    });

    it('si el archivo de la página ya no existe (hubo un despliegue), recarga una vez', async ()=>{
        const Pagina = lazyConRecarga(()=> Promise.reject(new TypeError('Failed to fetch dynamically imported module')));
        montar(Pagina);
        await vi.waitFor(()=> expect(recargar).toHaveBeenCalledTimes(1));
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('si vuelve a fallar justo después de recargar, muestra el error en vez de recargar sin fin', async ()=>{
        vi.spyOn(console, 'error').mockImplementation(()=>{});
        sessionStorage.setItem('recarga-por-version', String(Date.now()));
        const Pagina = lazyConRecarga(()=> Promise.reject(new TypeError('Failed to fetch')));
        montar(Pagina);
        expect(await screen.findByRole('alert')).toHaveTextContent('Algo ha fallado');
        expect(recargar).not.toHaveBeenCalled();
    });
});
