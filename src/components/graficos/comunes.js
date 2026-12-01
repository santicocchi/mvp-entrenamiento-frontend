// Ayudas de presentación compartidas por los gráficos (no calculan nada del negocio).

export const UN_DIA = 24 * 60 * 60 * 1000;

// '2026-10-21' → timestamp en hora local (new Date('2026-10-21') la toma en UTC y corre el día)
export function aTiempo(fecha) {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(a, m - 1, d).getTime();
}

// timestamp → '2026-10-21', para reutilizar los formateadores de utils/fechas
export function aFecha(tiempo) {
  const d = new Date(tiempo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Dominio del eje X. Con un solo punto se abre un día de cada lado para que no quede pegado al borde.
export function dominioDeTiempo(tiempos) {
  const min = tiempos[0];
  const max = tiempos[tiempos.length - 1];
  return min === max ? [min - UN_DIA, max + UN_DIA] : [min, max];
}

// Si el sistema pide menos movimiento, los gráficos se dibujan sin animación de entrada.
export function prefiereMenosMovimiento() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

// Id para el degradado del área: useId devuelve ':r1:' y los ':' rompen url(#…)
export const idSvg = (id) => id.replace(/[^a-zA-Z0-9_-]/g, '');

// ResponsiveContainer mide el contenedor con ResizeObserver; sin él (navegadores viejos, jsdom) no se dibuja el área
export const puedeMedir = () => typeof ResizeObserver !== 'undefined';

export const ANIMACION = { duracion: 700, curva: 'ease-out' };
