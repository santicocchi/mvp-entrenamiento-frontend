import { useId, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatearFechaCorta, hoy, sumarDias } from '../../utils/fechas';
import { Vacio } from '../Estado';
import {
  ANIMACION,
  ejesSegun,
  etiquetaEje,
  etiquetaTooltip,
  marcasDeTiempo,
  aTiempo,
  dominioDeTiempo,
  idSvg,
  prefiereMenosMovimiento,
  puedeMedir,
  useEsPantallaAncha,
} from '../graficos/comunes';

// Las tres métricas que ya manda el back por fecha (GET /progreso → por_fecha). Acá no se calcula ninguna.
const METRICAS = [
  { clave: 'pesoMaximo', nombre: 'Peso máximo' },
  { clave: 'rmEstimado', nombre: '1RM estimado' },
  { clave: 'volumen', nombre: 'Volumen' },
];

// Filtro de período, hecho en el cliente sobre los datos que ya llegaron
const PERIODOS = [
  { clave: '3M', dias: 90, nombre: 'Últimos 3 meses' },
  { clave: '1A', dias: 365, nombre: 'Último año' },
  { clave: 'Todo', dias: null, nombre: 'Todo' },
];

const numero = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });

function TooltipProgreso({ active, payload, label, labelFormatter, metrica }) {
  if (!active || !payload?.length) return null;
  const { valor, mejorSerie } = payload[0].payload;
  return (
    <div className="grafico-tooltip">
      <span className="grafico-tooltip-fecha">{labelFormatter(label)}</span>
      <span>
        <span className="grafico-tooltip-valor">{numero(valor)}</span> kg{' '}
        <span className="grafico-tooltip-fecha">{metrica.nombre.toLowerCase()}</span>
      </span>
      <span>
        Mejor serie: {mejorSerie.peso} kg × {mejorSerie.repeticiones}
      </span>
    </div>
  );
}

/**
 * US-19: evolución de un ejercicio en un solo gráfico de área, eligiendo la métrica y el período.
 * @param {{ porFecha: import('../../services/progreso.service').ProgresoDeLaFecha[] }} props
 */
export default function GraficoProgreso({ porFecha }) {
  const [metrica, setMetrica] = useState(METRICAS[0]);
  const [periodo, setPeriodo] = useState(PERIODOS[2]);
  const idDegradado = `degradado-${idSvg(useId())}`;
  const animar = !prefiereMenosMovimiento();
  const ancha = useEsPantallaAncha();
  const ejes = ejesSegun(ancha);

  const desde = periodo.dias ? sumarDias(hoy(), -periodo.dias) : null;
  const puntos = porFecha
    .filter((d) => !desde || d.fecha >= desde)
    .map((d) => ({
      fecha: d.fecha,
      tiempo: aTiempo(d.fecha),
      valor: d[metrica.clave],
      mejorSerie: d.mejorSerie,
    }));

  const primero = puntos[0];
  const ultimo = puntos[puntos.length - 1];
  const cambio = puntos.length > 1 ? Math.round((ultimo.valor - primero.valor) * 10) / 10 : null;
  const tiempos = puntos.map((p) => p.tiempo);

  return (
    <div className="grafico progreso-grafico">
      <div className="progreso-controles">
        <div className="segmentado" role="group" aria-label="Métrica del gráfico">
          {METRICAS.map((m) => (
            <button
              key={m.clave}
              type="button"
              aria-pressed={m.clave === metrica.clave}
              onClick={() => setMetrica(m)}
            >
              {m.nombre}
            </button>
          ))}
        </div>
        <div className="segmentado segmentado-chico" role="group" aria-label="Período">
          {PERIODOS.map((p) => (
            <button
              key={p.clave}
              type="button"
              title={p.nombre}
              aria-label={p.nombre}
              aria-pressed={p.clave === periodo.clave}
              onClick={() => setPeriodo(p)}
            >
              {p.clave}
            </button>
          ))}
        </div>
      </div>

      {puntos.length === 0 ? (
        <Vacio>No registraste este ejercicio en el período elegido. Probá con “Todo”.</Vacio>
      ) : (
        <>
          <p className="progreso-periodo">
            <strong>{numero(ultimo.valor)} kg</strong>
            {cambio === null
              ? `en la sesión del ${formatearFechaCorta(ultimo.fecha)}`
              : `${cambio === 0 ? 'sin cambios' : `${cambio > 0 ? '+' : '−'}${numero(Math.abs(cambio))} kg`} desde el ${formatearFechaCorta(primero.fecha)}`}
          </p>
          {puedeMedir() && (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart
                data={puntos}
                margin={{ top: 10, right: ancha ? 12 : 8, bottom: 0, left: -8 }}
              >
                <defs>
                  <linearGradient id={idDegradado} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="tiempo"
                  type="number"
                  scale="time"
                  domain={dominioDeTiempo(tiempos)}
                  ticks={marcasDeTiempo(tiempos, ejes.marcas)}
                  minTickGap={24}
                  tickFormatter={etiquetaEje}
                  tick={{ fontSize: ejes.letra }}
                  tickLine={false}
                  padding={{ left: 12, right: 12 }}
                />
                <YAxis
                  tick={{ fontSize: ejes.letra }}
                  domain={['auto', 'auto']}
                  tickFormatter={numero}
                  unit=" kg"
                  width={ejes.anchoY + 2}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  labelFormatter={etiquetaTooltip}
                  content={<TooltipProgreso metrica={metrica} />}
                  cursor={{ strokeWidth: 1 }}
                  allowEscapeViewBox={{ x: false, y: false }}
                  position={ancha ? undefined : { y: 0 }}
                />
                <Area
                  type="monotone"
                  dataKey="valor"
                  name={metrica.nombre}
                  stroke="currentColor"
                  strokeWidth={2.5}
                  fill={`url(#${idDegradado})`}
                  dot={
                    puntos.length <= 15
                      ? {
                          r: 3.5,
                          stroke: 'currentColor',
                          strokeWidth: 2,
                          className: 'grafico-punto',
                        }
                      : false
                  }
                  activeDot={{
                    r: 6,
                    fill: 'currentColor',
                    strokeWidth: 2,
                    className: 'grafico-punto-activo',
                  }}
                  isAnimationActive={animar}
                  animationDuration={ANIMACION.duracion}
                  animationEasing={ANIMACION.curva}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </>
      )}
    </div>
  );
}
