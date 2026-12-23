import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import clienteAxios from '../config/axios';
import { AuthProvider } from './AuthProvider';
import UseAuth from '../hooks/UseAuth';

vi.mock('../config/axios', ()=> ({ default: vi.fn(), SESION_CADUCADA: 'sesion-caducada' }));

const Sonda = ()=>{
    const { auth, cargando } = UseAuth();
    if(cargando) return <p>cargando</p>;
    return <p>{ auth._id ? `sesión de ${auth.nombres}` : 'sin sesión' }</p>;
};

const montar = ()=> render(<AuthProvider><Sonda /></AuthProvider>);

beforeEach(()=>{ clienteAxios.mockReset(); });

describe('<AuthProvider />', ()=>{
    it('sin token no llama al backend', async ()=>{
        montar();
        expect(await screen.findByText('sin sesión')).toBeInTheDocument();
        expect(clienteAxios).not.toHaveBeenCalled();
    });

    // Regresión: el backend responde { user: {...} } y antes se perdía la sesión al recargar
    it('con token recupera la sesión desde la respuesta { user }', async ()=>{
        localStorage.setItem('token', 'jwt-123');
        clienteAxios.mockResolvedValue({ data: { user: { _id: 'u1', nombres: 'Ana' } } });
        montar();

        expect(await screen.findByText('sesión de Ana')).toBeInTheDocument();
        // El token lo añade el interceptor de clienteAxios
        expect(clienteAxios).toHaveBeenCalledWith('/user/perfil');
    });

    it('un token caducado (401) se descarta', async ()=>{
        localStorage.setItem('token', 'caducado');
        clienteAxios.mockRejectedValue({ response: { status: 401 } });
        montar();

        expect(await screen.findByText('sin sesión')).toBeInTheDocument();
        expect(localStorage.getItem('token')).toBeNull();
    });

    it('un fallo de red no borra el token', async ()=>{
        localStorage.setItem('token', 'jwt-123');
        clienteAxios.mockRejectedValue(new Error('Network Error'));
        montar();

        expect(await screen.findByText('sin sesión')).toBeInTheDocument();
        expect(localStorage.getItem('token')).toBe('jwt-123');
    });

    it('cierra la sesión cuando una petición avisa de que caducó', async ()=>{
        localStorage.setItem('token', 'jwt-123');
        clienteAxios.mockResolvedValue({ data: { user: { _id: 'u1', nombres: 'Ana' } } });
        montar();
        expect(await screen.findByText('sesión de Ana')).toBeInTheDocument();

        act(()=>{ window.dispatchEvent(new Event('sesion-caducada')); });

        expect(screen.getByText('sin sesión')).toBeInTheDocument();
    });
});
