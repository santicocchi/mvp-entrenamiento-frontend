import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Deportistas from './Deportistas';
import { deportistasService } from '../../services/deportistas.service';

vi.mock('../../services/deportistas.service', () => ({
  deportistasService: { listar: vi.fn(), vincular: vi.fn() },
}));

// US-04: de cada deportista se muestra su plan vigente con su vigencia, o que no tiene.
// deportistasService.listar ya devuelve camelCase: planVigente { nombre, desde, hasta }.
describe('Deportistas: lista con plan vigente (US-04)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    deportistasService.listar.mockResolvedValue([
      {
        id: 3,
        nombre: 'Juan Pérez',
        email: 'juan@gym.com',
        planVigente: { nombre: 'Fuerza', desde: '2026-10-01', hasta: '2026-11-30' },
      },
      { id: 4, nombre: 'Sofía Ruiz', email: 'sofia@gym.com', planVigente: null },
    ]);
  });

  async function fila(nombre) {
    render(
      <MemoryRouter>
        <Deportistas />
      </MemoryRouter>,
    );
    return within((await screen.findByText(nombre)).closest('tr'));
  }

  it('muestra el plan vigente con las fechas de su vigencia', async () => {
    const juan = await fila('Juan Pérez');

    expect(juan.getByText('Fuerza')).toBeInTheDocument();
    expect(juan.getByText('01/10/2026 al 30/11/2026')).toBeInTheDocument();
  });

  it('si no tiene plan vigente lo indica', async () => {
    const sofia = await fila('Sofía Ruiz');

    expect(sofia.getByText('Sin plan')).toBeInTheDocument();
    expect(sofia.getByText('—')).toBeInTheDocument();
  });
});
