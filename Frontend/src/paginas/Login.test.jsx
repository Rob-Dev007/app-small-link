import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AuthContext from '../context/AuthProvider';
import clienteAxios from '../config/axios';
import Login from './Login';

vi.mock('../config/axios', ()=> ({ default: { post: vi.fn() } }));

const montar = ()=>{
    const setAuth = vi.fn();
    render(
        <AuthContext.Provider value={{ auth: {}, setAuth, cargando: false, cerrarSesion: vi.fn() }}>
            <MemoryRouter initialEntries={[ '/login' ]}>
                <Routes>
                    <Route path="/login" element={ <Login /> } />
                    <Route path="/dashboard" element={ <h1>Panel</h1> } />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );
    return { setAuth, user: userEvent.setup() };
};

const rellenar = async (user, correo, password)=>{
    await user.type(screen.getByLabelText('Correo'), correo);
    await user.type(screen.getByLabelText('Contraseña'), password);
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }));
};

beforeEach(()=>{ clienteAxios.post.mockReset(); });

describe('<Login />', ()=>{
    it('pide correo y contraseña sin llamar al backend', async ()=>{
        const { user } = montar();
        await user.click(screen.getByRole('button', { name: /iniciar sesión/i }));
        expect(screen.getByRole('alert')).toHaveTextContent('Escribe tu correo y tu contraseña');
        expect(clienteAxios.post).not.toHaveBeenCalled();
    });

    it('con credenciales válidas guarda el token y entra al panel', async ()=>{
        const usuario = { _id: 'u1', nombres: 'Ana', correo: 'ana@correo.test', token: 'jwt-123' };
        clienteAxios.post.mockResolvedValue({ data: usuario });
        const { user, setAuth } = montar();

        await rellenar(user, '  ana@correo.test ', 'secreto123');

        expect(clienteAxios.post).toHaveBeenCalledWith('user/login', { correo: 'ana@correo.test', password: 'secreto123' });
        expect(localStorage.getItem('token')).toBe('jwt-123');
        expect(setAuth).toHaveBeenCalledWith(usuario);
        expect(await screen.findByRole('heading', { name: 'Panel' })).toBeInTheDocument();
    });

    it('muestra el mensaje del backend si las credenciales son incorrectas', async ()=>{
        clienteAxios.post.mockRejectedValue({ response: { data: { msg: 'Correo o contraseña incorrectos' } } });
        const { user } = montar();

        await rellenar(user, 'ana@correo.test', 'mala');

        expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
        expect(localStorage.getItem('token')).toBeNull();
        expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeEnabled();
    });

    it('el aviso desaparece al volver a escribir', async ()=>{
        const { user } = montar();
        await user.click(screen.getByRole('button', { name: /iniciar sesión/i }));
        expect(screen.getByRole('alert')).toBeInTheDocument();
        await user.type(screen.getByLabelText('Correo'), 'a');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
