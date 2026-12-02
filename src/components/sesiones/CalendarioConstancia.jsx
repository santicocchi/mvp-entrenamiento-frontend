import { useState } from 'react';
import { diasEntre, formatearFechaLarga, hoy, partesFecha, sumarDias } from '../../utils/fechas';

const DIAS_SEMANA = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

// Solo visual: el tono del casillero según el cumplimiento que calculó el back
function nivelDe(cumplimiento) {
  if (cumplimiento >= 100) return 'completo';
  if (cumplimiento >= 50) return 'medio';
  return 'bajo';
}

// Columna del día con la semana empezando el lunes (0 = lunes … 6 = domingo)
function columnaDe(fecha) {
  const [a, m, d] = fecha.split('-').map(Number);
  return (new Date(Date.UTC(a, m - 1, d)).getUTCDay() + 6) % 7;
}

const textoSesiones = (lista) =>
  lista.map((s) => `${s.rutina || 'Rutina sin nombre'} ${s.cumplimiento} %`).join(', ');

/**
 * US-20 y US-12: un casillero por día del rango, marcado si ese día hubo sesión y teñido según el cumplimiento.
 * Usa solo fecha, rutina y cumplimiento, así sirve también para la vista del entrenador (RN17).
 * @param {{ sesiones: { fecha: string, rutina: string, cumplimiento: number }[], desde?: string, hasta?: string }} props
 */
export default function CalendarioConstancia({ sesiones, desde, hasta }) {
  const [elegido, setElegido] = useState(null);

  const fechas = sesiones.map((s) => s.fecha).sort();
  const inicio = desde || fechas[0];
  const fin = hasta || fechas[fechas.length - 1];
  if (!inicio || !fin || inicio > fin) return null;

  const porDia = new Map();
  for (const sesion of sesiones)
    porDia.set(sesion.fecha, [...(porDia.get(sesion.fecha) ?? []), sesion]);

  const dias = Array.from({ length: diasEntre(inicio, fin) + 1 }, (_, i) => sumarDias(inicio, i));
  const entrenados = dias.filter((d) => porDia.has(d)).length;
  const hoyMismo = hoy();
  const sesionesElegidas = elegido && porDia.get(elegido);

  return (
    <div className="calendario">
      <div className="calendario-cabecera">
        <span className="calendario-total">
          {entrenados}
          <small>
            {entrenados === 1 ? 'día entrenado' : 'días entrenados'} de {dias.length}
          </small>
        </span>
      </div>

      <div className="calendario-semana" aria-hidden="true">
        {DIAS_SEMANA.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <ol className="calendario-dias" aria-label="Días del período">
        {Array.from({ length: columnaDe(inicio) }, (_, i) => (
          <li
            key={`hueco-${i}`}
            className="calendario-dia calendario-dia-vacio"
            aria-hidden="true"
          />
        ))}
        {dias.map((fecha, i) => {
          const { dia, mes } = partesFecha(fecha);
          const delDia = porDia.get(fecha);
          const contenido = (
            <>
              {(i === 0 || dia === '1') && <span className="calendario-dia-mes">{mes}</span>}
              {dia}
            </>
          );
          const clase = `calendario-dia${fecha === hoyMismo ? ' calendario-dia-hoy' : ''}`;
          return (
            <li
              key={fecha}
              aria-label={delDia ? undefined : `${formatearFechaLarga(fecha)}: sin sesión`}
            >
              {delDia ? (
                <button
                  type="button"
                  className={clase}
                  data-nivel={nivelDe(Math.max(...delDia.map((s) => s.cumplimiento)))}
                  aria-pressed={elegido === fecha}
                  aria-label={`${formatearFechaLarga(fecha)}: ${textoSesiones(delDia)}`}
                  onClick={() => setElegido(elegido === fecha ? null : fecha)}
                >
                  {contenido}
                </button>
              ) : (
                <span className={clase} aria-hidden="true">
                  {contenido}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {/* El día elegido se destaca con el mismo estilo que la tarjeta de récord personal */}
      <div className="calendario-detalle" aria-live="polite">
        {sesionesElegidas ? (
          <div className="tarjeta-numero tarjeta-record calendario-elegido">
            <span className="tarjeta-numero-titulo">{formatearFechaLarga(elegido)}</span>
            {sesionesElegidas.map((s, i) => (
              <span key={`${s.rutina}-${i}`} className="calendario-elegido-sesion">
                <span className="calendario-elegido-rutina">{s.rutina || 'Rutina sin nombre'}</span>
                <span className="numero-grande" data-nivel={nivelDe(s.cumplimiento)}>
                  {s.cumplimiento}
                  <small> %</small>
                </span>
              </span>
            ))}
          </div>
        ) : (
          <p className="texto-suave">Tocá un día marcado para ver la rutina y el cumplimiento.</p>
        )}
      </div>

      <ul className="calendario-leyenda" aria-label="Referencias del calendario">
        <li>
          <i aria-hidden="true" />
          Sin sesión
        </li>
        <li>
          <i data-nivel="bajo" aria-hidden="true" />
          Menos de 50 %
        </li>
        <li>
          <i data-nivel="medio" aria-hidden="true" />
          50 a 99 %
        </li>
        <li>
          <i data-nivel="completo" aria-hidden="true" />
          100 %
        </li>
      </ul>
    </div>
  );
}
