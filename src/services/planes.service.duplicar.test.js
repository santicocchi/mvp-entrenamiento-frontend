import { http } from '../api/httpClient';
import { planesService } from './planes.service';

vi.mock('../api/httpClient', () => ({ http: { post: vi.fn() } }));

describe('planesService.duplicar (US-10)', () => {
  it('hace POST /planes/{id}/duplicado sin cuerpo y devuelve el id del plan nuevo', async () => {
    http.post.mockResolvedValue({ id: 8 });

    expect(await planesService.duplicar(5)).toEqual({ id: 8 });
    expect(http.post).toHaveBeenCalledWith('/planes/5/duplicado');
  });

  it('deja subir el error del back sin atraparlo', async () => {
    http.post.mockRejectedValue(new Error('El plan no es tuyo.'));

    await expect(planesService.duplicar(5)).rejects.toThrow('El plan no es tuyo.');
  });
});
