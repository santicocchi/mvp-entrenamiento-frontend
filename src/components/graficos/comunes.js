// Ayudas de presentación compartidas por los gráficos (no calculan nada del negocio).
import { formatearFechaCorta, formatearFechaLarga, sumarDias } from '../../utils/fechas';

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

// Dominio del eje X temporal: de la primera a la última sesión. Con una sola fecha, dataMin === dataMax
// y el punto quedaría sin eje: se abre un día de cada lado.
export function dominioDeTiempo(tiempos) {
  const min = tiempos[0];
  const max = tiempos[tiempos.length - 1];
  return min === max ? [min - UN_DIA, max + UN_DIA] : ['dataMin', 'dataMax'];
}

// Hasta `cantidad` marcas repartidas parejo entre la primera y la última fecha, cada una a la medianoche
// de un día (no tienen que coincidir con una sesión: el eje es de tiempo, no de categorías).
export function marcasDeTiempo(tiempos, cantidad = 5) {
  const min = tiempos[0];
  const max = tiempos[tiempos.length - 1];
  if (min === max) return [min];
  const dias = Math.round((max - min) / UN_DIA);
  const tramos = Math.min(cantidad, dias + 1) - 1;
  const desde = aFecha(min);
  const marcas = Array.from({ length: tramos + 1 }, (_, i) =>
    aTiempo(sumarDias(desde, Math.round((dias * i) / tramos))),
  );
  return [...new Set(marcas)];
}

// Eje: dd/MM. Tooltip: la fecha completa ("Viernes 18 de septiembre").
export const etiquetaEje = (tiempo) => formatearFechaCorta(aFecha(tiempo));
export const etiquetaTooltip = (tiempo) => formatearFechaLarga(aFecha(tiempo));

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
