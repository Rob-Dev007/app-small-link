import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AuthContext from '../context/AuthProvider';
import RutaProtegida from './RutasProtegidas';

// La cabecera y el fondo no influyen en el acceso
vi.mock('../components/DashboardHeader', ()=> ({ default: ()=> null }));
vi.mock('../components/dashboard/FondoPanel', ()=> ({ default: ()=> null }));

const montar = (valor)=> render(
    <AuthContext.Provider value={{ setAuth: vi.fn(), cerrarSesion: vi.fn(), ...valor }}>
        <MemoryRouter initialEntries={[ '/dashboard' ]}>
            <Routes>
                <Route path="/login" element={ <h1>Login</h1> } />
                <Route path="/dashboard" element={ <RutaProtegida /> }>
                    <Route index element={ <h1>Panel</h1> } />
                </Route>
            </Routes>
        </MemoryRouter>
    </AuthContext.Provider>
);

describe('<RutaProtegida />', ()=>{
    it('mientras comprueba la sesión muestra un indicador, sin redirigir', ()=>{
        montar({ auth: {}, cargando: true });
        expect(screen.getByText('Cargando…')).toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Login' })).not.toBeInTheDocument();
    });

    it('sin sesión redirige al login', ()=>{
        montar({ auth: {}, cargando: false });
        expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    });

    it('con sesión muestra el panel', ()=>{
        montar({ auth: { _id: 'u1' }, cargando: false });
        expect(screen.getByRole('heading', { name: 'Panel' })).toBeInTheDocument();
    });
});
