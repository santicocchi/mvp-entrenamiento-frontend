import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatearFechaCorta } from '../utils/fechas';
import { Vacio } from './Estado';
import {
  ANIMACION,
  aTiempo,
  dominioDeTiempo,
  etiquetaEje,
  etiquetaTooltip,
  marcasDeTiempo,
  prefiereMenosMovimiento,
} from './graficos/comunes';

// Desde cuántos registros se deja de dibujar un punto en cada uno (con más, se pisan y forman una mancha)
const MUCHOS_PUNTOS = 15;

// Primer y último valor de la serie y cuánto cambió entre los dos. null si hay menos de dos valores.
function calcularResumen(puntos, clave) {
  const conDato = puntos.filter((p) => typeof p[clave] === 'number');
  if (conDato.length < 2) return null;
  const primero = conDato[0];
  const ultimo = conDato[conDato.length - 1];
  const cambio = Math.round((ultimo[clave] - primero[clave]) * 100) / 100;
  return { ultimo: ultimo[clave], cambio, desde: primero.fecha };
}

// Dibuja solo el punto del último valor, con un aro del color de la tarjeta para despegarlo de la línea
function soloElUltimo(cantidad, color) {
  return function PuntoFinal({ cx, cy, index, key }) {
    if (index !== cantidad - 1) return <g key={key} />;
    return (
      <circle
        key={key}
        cx={cx}
        cy={cy}
        r={5}
        fill={color}
        strokeWidth={2}
        className="grafico-punto-final"
      />
    );
  };
}

// '62.5' → '62,5'
const formatearValor = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 2 });

// Tooltip oscuro con borde lima: la fecha y el valor de cada serie
function TooltipEvolucion({ active, payload, label, labelFormatter, unidad }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="grafico-tooltip">
      <span className="grafico-tooltip-fecha">{labelFormatter(label)}</span>
      {payload.map((p) => (
        <span key={p.dataKey}>
          <span className="grafico-tooltip-valor">{formatearValor(p.value)}</span> {unidad}
          {payload.length > 1 && <span className="grafico-tooltip-fecha"> {p.name}</span>}
        </span>
      ))}
    </div>
  );
}

// Gráfico de líneas genérico para evoluciones por fecha.
// El eje X es de tiempo real: la distancia entre puntos es proporcional a los días que pasaron.
// series: [{ clave: 'pesoMaximo', nombre: 'Peso máximo', color: '#12607a' }]
// Con una sola serie el trazo toma el color de acento del tema (currentColor = --primario).
// resumida (opcional, la usa Mediciones): muestra arriba el último valor y cuánto cambió desde el
// primero, y con muchos registros dibuja solo la línea con el último punto marcado.
export default function GraficoEvolucion({
  datos = [],
  series = [],
  unidad = 'kg',
  alto = 280,
  resumida = false,
}) {
  if (datos.length === 0) {
    return <Vacio>No hay datos para mostrar.</Vacio>;
  }

  const puntos = datos
    .map((d) => ({ ...d, tiempo: aTiempo(d.fecha) }))
    .sort((a, b) => a.tiempo - b.tiempo);

  const tiempos = puntos.map((p) => p.tiempo);
  const dominio = dominioDeTiempo(tiempos);

  const resumen = resumida && series.length === 1 ? calcularResumen(puntos, series[0].clave) : null;
  const soloLinea = resumida && puntos.length > MUCHOS_PUNTOS;
  const animar = !prefiereMenosMovimiento();
  const colorDe = (s) => (series.length === 1 ? 'currentColor' : s.color);

  return (
    <div className="grafico">
      {resumen && (
        <p className="grafico-resumen">
          Último:{' '}
          <strong>
            {formatearValor(resumen.ultimo)} {unidad}
          </strong>
          <span className="grafico-cambio">
            {resumen.cambio === 0
              ? 'sin cambios'
              : `${resumen.cambio < 0 ? '−' : '+'}${formatearValor(Math.abs(resumen.cambio))} ${unidad}`}
          </span>
          <span>desde el {formatearFechaCorta(resumen.desde)}</span>
        </p>
      )}
      <ResponsiveContainer width="100%" height={alto}>
        <LineChart data={puntos} margin={{ top: 10, right: 16, bottom: 0, left: -8 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="tiempo"
            type="number"
            scale="time"
            domain={dominio}
            ticks={marcasDeTiempo(tiempos)}
            minTickGap={24}
            tickFormatter={etiquetaEje}
            tick={{ fontSize: 12 }}
            tickLine={false}
            padding={{ left: 12, right: 12 }}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            domain={['auto', 'auto']}
            unit={` ${unidad}`}
            width={70}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            labelFormatter={etiquetaTooltip}
            content={<TooltipEvolucion unidad={unidad} />}
            cursor={{ strokeWidth: 1 }}
          />
          {series.length > 1 && <Legend />}
          {series.map((s) => (
            <Line
              key={s.clave}
              type="monotone"
              dataKey={s.clave}
              name={s.nombre}
              stroke={colorDe(s)}
              strokeWidth={2.5}
              dot={
                soloLinea
                  ? soloElUltimo(puntos.length, colorDe(s))
                  : { r: 3.5, stroke: colorDe(s), strokeWidth: 2, className: 'grafico-punto' }
              }
              activeDot={{
                r: 6,
                fill: colorDe(s),
                strokeWidth: 2,
                className: 'grafico-punto-activo',
              }}
              isAnimationActive={animar}
              animationDuration={ANIMACION.duracion}
              animationEasing={ANIMACION.curva}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
