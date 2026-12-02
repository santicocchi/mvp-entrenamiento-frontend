import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Inicio from './Inicio';
import { useAuth } from '../../context/AuthContext';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
  rutaInicialPorRol: (rol) =>
    rol === 'ENTRENADOR' ? '/entrenador/deportistas' : '/deportista/plan',
}));

const renderizar = () =>
  render(
    <MemoryRouter>
      <Inicio />
    </MemoryRouter>,
  );

describe('Página de inicio', () => {
  it('sin sesión lleva al login y al registro', () => {
    useAuth.mockReturnValue({ usuario: null });
    renderizar();
    const ingresar = screen.getAllByRole('link', { name: 'Ingresar' });
    expect(ingresar.length).toBeGreaterThan(0);
    ingresar.forEach((l) => expect(l).toHaveAttribute('href', '/login'));
    expect(screen.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('href', '/registro');
  });

  it('con sesión lleva a la pantalla inicial de su rol', () => {
    useAuth.mockReturnValue({ usuario: { nombre: 'Laura', rol: 'ENTRENADOR' } });
    renderizar();
    screen
      .getAllByRole('link', { name: 'Ir a mi cuenta' })
      .forEach((l) => expect(l).toHaveAttribute('href', '/entrenador/deportistas'));
    expect(screen.queryByRole('link', { name: 'Crear cuenta' })).not.toBeInTheDocument();
  });
});
