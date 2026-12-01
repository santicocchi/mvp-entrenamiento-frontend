import { act, renderHook } from '@testing-library/react';
import { useArmarPlan } from './useArmarPlan';
import { planesService } from '../services/planes.service';

vi.mock('../services/planes.service', () => ({
  planesService: { crear: vi.fn(), modificar: vi.fn() },
}));

// Plan Fuerza como lo devuelve planesService.obtener (camelCase)
const fuerza = {
  id: 5,
  nombre: 'Fuerza',
  indicaciones: 'Pausa de 2 minutos',
  rutinas: [
    {
      id: 11,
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
        {
          ejercicioId: 2,
          ejercicioNombre: 'Peso muerto',
          orden: 2,
          seriesObjetivo: 3,
          repsMin: 8,
          repsMax: 10,
          rirObjetivo: 2,
        },
      ],
    },
  ],
};

describe('useArmarPlan al modificar un plan (US-09)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('arranca con los datos del plan existente', () => {
    const { result } = renderHook(() => useArmarPlan(fuerza));

    expect(result.current.plan.nombre).toBe('Fuerza');
    expect(result.current.plan.indicaciones).toBe('Pausa de 2 minutos');
    expect(result.current.plan.rutinas[0].dosificaciones.map((d) => d.ejercicioId)).toEqual([1, 2]);
  });

  it('guarda con modificar (no con crear) y devuelve el id', async () => {
    planesService.modificar.mockResolvedValue({ id: 5 });
    const { result } = renderHook(() => useArmarPlan(fuerza));

    act(() => result.current.acciones.cambiarDatos('nombre', 'Fuerza 2'));
    let id;
    await act(async () => {
      id = await result.current.guardar(5);
    });

    expect(id).toBe(5);
    expect(planesService.crear).not.toHaveBeenCalled();
    expect(planesService.modificar).toHaveBeenCalledWith(5, {
      nombre: 'Fuerza 2',
      indicaciones: 'Pausa de 2 minutos',
      rutinas: [
        {
          nombre: 'Piernas',
          dosificaciones: [
            {
              ejercicioId: 1,
              orden: 1,
              seriesObjetivo: 3,
              repsMin: 8,
              repsMax: 10,
              rirObjetivo: 2,
            },
            {
              ejercicioId: 2,
              orden: 2,
              seriesObjetivo: 3,
              repsMin: 8,
              repsMax: 10,
              rirObjetivo: 2,
            },
          ],
        },
      ],
    });
  });

  it('el orden de los ejercicios se recalcula según la posición después de moverlos', async () => {
    planesService.modificar.mockResolvedValue({ id: 5 });
    const { result } = renderHook(() => useArmarPlan(fuerza));
    const clave = result.current.plan.rutinas[0].clave;

    act(() => result.current.acciones.moverEjercicio(clave, 1, -1));
    await act(async () => {
      await result.current.guardar(5);
    });

    const [, enviado] = planesService.modificar.mock.calls[0];
    expect(enviado.rutinas[0].dosificaciones.map((d) => [d.ejercicioId, d.orden])).toEqual([
      [2, 1],
      [1, 2],
    ]);
  });

  it('E10: si el plan ya empezó, muestra el mensaje del back tal cual y no devuelve id', async () => {
    planesService.modificar.mockRejectedValue(
      new Error('El plan ya empezó; no se puede modificar.'),
    );
    const { result } = renderHook(() => useArmarPlan(fuerza));

    let id;
    await act(async () => {
      id = await result.current.guardar(5);
    });

    expect(id).toBeNull();
    expect(result.current.error).toBe('El plan ya empezó; no se puede modificar.');
    expect(result.current.guardando).toBe(false);
  });

  it('el plan modificado cumple las mismas reglas que al crearlo: no manda un plan sin nombre', async () => {
    const { result } = renderHook(() => useArmarPlan(fuerza));

    act(() => result.current.acciones.cambiarDatos('nombre', '  '));
    await act(async () => {
      await result.current.guardar(5);
    });

    expect(result.current.error).toBe('El plan tiene que tener un nombre.');
    expect(planesService.modificar).not.toHaveBeenCalled();
  });
});
