import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PlanDetalle from './PlanDetalle';
import { ApiError } from '../../api/httpClient';
import { planesService } from '../../services/planes.service';
import { deportistasService } from '../../services/deportistas.service';

vi.mock('../../services/planes.service', () => ({
  planesService: { obtener: vi.fn(), duplicar: vi.fn(), asignar: vi.fn() },
}));
vi.mock('../../services/deportistas.service', () => ({
  deportistasService: { listar: vi.fn() },
}));

// Plan Fuerza del Paso 10 (id 5) y su copia (id 8), como los devuelve planesService.obtener
const plan = (id, nombre) => ({
  id,
  nombre,
  indicaciones: 'Pausa de 2 minutos',
  rutinas: [
    {
      id: id * 10,
      nombre: 'Piernas',
      dosificaciones: [
        {
          ejercicioId: 1,
          ejercicioNombre: 'Sentadilla con barra',
          orden: 1,
          seriesObjetivo: 3,
          repsMin: 8,
          repsMax: 10,
          rirObjetivo: 2,
        },
      ],
    },
  ],
});

describe('PlanDetalle: duplicar un plan (US-10)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    planesService.obtener.mockImplementation(async (id) =>
      Number(id) === 8 ? plan(8, 'Fuerza (copia)') : plan(5, 'Fuerza'),
    );
    deportistasService.listar.mockResolvedValue([]);
  });

  async function abrir() {
    const usuario = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/entrenador/planes/5']}>
        <Routes>
          <Route path="/entrenador/planes/:id" element={<PlanDetalle />} />
        </Routes>
      </MemoryRouter>,
    );
    await screen.findByRole('heading', { name: 'Fuerza' });
    return usuario;
  }

  it('E15: duplica el plan y abre la copia, avisando que no tiene deportistas', async () => {
    planesService.duplicar.mockResolvedValue({ id: 8 });
    const usuario = await abrir();

    await usuario.click(screen.getByRole('button', { name: 'Duplicar' }));

    expect(await screen.findByRole('heading', { name: 'Fuerza (copia)' })).toBeInTheDocument();
    expect(planesService.duplicar).toHaveBeenCalledWith('5');
    expect(planesService.obtener).toHaveBeenLastCalledWith('8');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Copia de «Fuerza» creada, sin deportistas. Podés modificarla antes de asignarla.',
    );
  });

  it('la copia se puede modificar antes de asignarla', async () => {
    planesService.duplicar.mockResolvedValue({ id: 8 });
    const usuario = await abrir();

    await usuario.click(screen.getByRole('button', { name: 'Duplicar' }));
    await screen.findByRole('heading', { name: 'Fuerza (copia)' });

    expect(screen.getByRole('link', { name: 'Modificar' })).toHaveAttribute(
      'href',
      '/entrenador/planes/8/editar',
    );
  });

  it('mientras duplica, el botón queda deshabilitado y un segundo clic no crea otra copia', async () => {
    let terminar;
    planesService.duplicar.mockReturnValue(new Promise((resolver) => (terminar = resolver)));
    const usuario = await abrir();

    await usuario.click(screen.getByRole('button', { name: 'Duplicar' }));
    const boton = screen.getByRole('button', { name: 'Duplicando…' });
    expect(boton).toBeDisabled();
    await usuario.click(boton);

    expect(planesService.duplicar).toHaveBeenCalledTimes(1);
    terminar({ id: 8 });
    expect(await screen.findByRole('heading', { name: 'Fuerza (copia)' })).toBeInTheDocument();
  });

  it('un doble clic rápido crea una sola copia', async () => {
    let terminar;
    planesService.duplicar.mockReturnValue(new Promise((resolver) => (terminar = resolver)));
    await abrir();

    const boton = screen.getByRole('button', { name: 'Duplicar' });
    // Dos clics en el mismo instante, antes de que React vuelva a dibujar
    boton.click();
    boton.click();

    expect(planesService.duplicar).toHaveBeenCalledTimes(1);
    terminar({ id: 8 });
    expect(await screen.findByRole('heading', { name: 'Fuerza (copia)' })).toBeInTheDocument();
  });

  it('si el back rechaza, muestra su mensaje tal cual y se queda en el plan original', async () => {
    planesService.duplicar.mockRejectedValue(new ApiError(403, 'El plan no es tuyo.'));
    const usuario = await abrir();

    await usuario.click(screen.getByRole('button', { name: 'Duplicar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('El plan no es tuyo.');
    expect(screen.getByRole('heading', { name: 'Fuerza' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Duplicar' })).toBeEnabled();
  });

  it('al abrir un plan sin duplicar no muestra el aviso de copia', async () => {
    await abrir();

    expect(screen.queryByText(/Copia de/)).not.toBeInTheDocument();
  });
});
