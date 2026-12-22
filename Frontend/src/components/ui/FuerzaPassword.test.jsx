import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import FuerzaPassword from './FuerzaPassword';

describe('<FuerzaPassword />', ()=>{
    it('no se muestra con los campos vacíos', ()=>{
        const { container } = render(<FuerzaPassword password="" repetir="" />);
        expect(container).toBeEmptyDOMElement();
    });

    it('marca como débil una contraseña de menos de 8 caracteres', ()=>{
        render(<FuerzaPassword password="Ab1!" repetir="" />);
        expect(screen.getByText('Débil')).toBeInTheDocument();
    });

    it('da "Excelente" a una contraseña larga y variada', ()=>{
        render(<FuerzaPassword password="Clave-Segura-2026" repetir="" />);
        expect(screen.getByText('Excelente')).toBeInTheDocument();
    });

    it('indica si las contraseñas coinciden', ()=>{
        const { rerender } = render(<FuerzaPassword password="prueba1234" repetir="prueba123" />);
        expect(screen.getByText('Las contraseñas coinciden')).toHaveClass('text-zinc-400');
        rerender(<FuerzaPassword password="prueba1234" repetir="prueba1234" />);
        expect(screen.getByText('Las contraseñas coinciden')).toHaveClass('text-emerald-600');
    });
});
