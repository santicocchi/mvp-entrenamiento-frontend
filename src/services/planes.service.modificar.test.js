import { http } from '../api/httpClient';
import { planesService } from './planes.service';

vi.mock('../api/httpClient', () => ({ http: { put: vi.fn() } }));

// Plan como lo arma useArmarPlan (camelCase)
const plan = {
  nombre: 'Fuerza 2',
  indicaciones: 'Pausa de 3 minutos',
  rutinas: [
    {
      nombre: 'Piernas',
      dosificaciones: [
        { ejercicioId: 1, orden: 1, seriesObjetivo: 4, repsMin: 8, repsMax: 10, rirObjetivo: 2 },
      ],
    },
  ],
};

describe('planesService.modificar (US-09)', () => {
  it('hace PUT /planes/{id} con el mismo cuerpo que crear, en snake_case', async () => {
    http.put.mockResolvedValue({ id: 5 });

    expect(await planesService.modificar(5, plan)).toEqual({ id: 5 });
    expect(http.put).toHaveBeenCalledWith('/planes/5', {
      nombre: 'Fuerza 2',
      indicaciones: 'Pausa de 3 minutos',
      rutinas: [
        {
          nombre: 'Piernas',
          dosificaciones: [
            {
              ejercicio_id: 1,
              orden: 1,
              series_objetivo: 4,
              reps_min: 8,
              reps_max: 10,
              rir_objetivo: 2,
            },
          ],
        },
      ],
    });
  });

  it('no manda las indicaciones si quedaron vacías', async () => {
    http.put.mockResolvedValue({ id: 5 });

    await planesService.modificar(5, { ...plan, indicaciones: '   ' });

    expect(http.put.mock.calls[0][1]).not.toHaveProperty('indicaciones', expect.anything());
  });

  it('deja subir el error del back sin atraparlo', async () => {
    http.put.mockRejectedValue(new Error('El plan ya empezó; no se puede modificar.'));

    await expect(planesService.modificar(5, plan)).rejects.toThrow(
      'El plan ya empezó; no se puede modificar.',
    );
  });
});
