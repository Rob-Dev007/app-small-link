import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AuthContext from '../context/AuthProvider';
import clienteAxios from '../config/axios';
import Configuracion from './configuracion';

vi.mock('../config/axios', ()=> ({ default: { put: vi.fn() } }));

describe('<Configuracion /> · cambiar contraseña', ()=>{
    it('guarda el token nuevo que devuelve el backend para no cerrar esta sesión', async ()=>{
        localStorage.setItem('token', 'token-viejo');
        clienteAxios.put.mockResolvedValue({ data: { msg: 'Contraseña actualizada', token: 'token-nuevo' } });
        const user = userEvent.setup();
        render(
            <AuthContext.Provider value={{ auth: { _id: 'u1', nombres: 'Ana', apellidos: 'Pérez', correo: 'ana@correo.test' }, setAuth: vi.fn(), cerrarSesion: vi.fn() }}>
                <Configuracion />
            </AuthContext.Provider>
        );

        await user.type(screen.getByLabelText('Contraseña actual'), 'clave-actual-1');
        await user.type(screen.getByLabelText('Nueva contraseña'), 'clave-nueva-2');
        await user.type(screen.getByLabelText('Repite la nueva'), 'clave-nueva-2');
        await user.click(screen.getByRole('button', { name: /cambiar contraseña/i }));

        expect(clienteAxios.put).toHaveBeenCalledWith('/user/password', { actual: 'clave-actual-1', nueva: 'clave-nueva-2' }, expect.any(Object));
        expect(localStorage.getItem('token')).toBe('token-nuevo');
        expect(await screen.findByText(/Se cerró la sesión en tus otros dispositivos/)).toBeInTheDocument();
    });
});
