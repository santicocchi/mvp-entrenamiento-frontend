import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatearFechaCorta, formatearFecha } from '../utils/fechas';
import { Vacio } from './Estado';

const UN_DIA = 24 * 60 * 60 * 1000;

// '2026-10-21' → timestamp en hora local (new Date('2026-10-21') la toma en UTC y corre el día)
function aTiempo(fecha) {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(a, m - 1, d).getTime();
}

// timestamp → '2026-10-21', para reutilizar los formateadores de utils/fechas
function aFecha(tiempo) {
  const d = new Date(tiempo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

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

// Dibuja solo el punto del último valor, resaltado con un aro blanco
function soloElUltimo(cantidad, color) {
  return function PuntoFinal({ cx, cy, index, key }) {
    if (index !== cantidad - 1) return <g key={key} />;
    return <circle key={key} cx={cx} cy={cy} r={5} fill={color} stroke="#ffffff" strokeWidth={2} />;
  };
}

// '62.5' → '62,5'
const formatearValor = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 2 });

// Gráfico de líneas genérico para evoluciones por fecha.
// El eje X es de tiempo real: la distancia entre puntos es proporcional a los días que pasaron.
// series: [{ clave: 'pesoMaximo', nombre: 'Peso máximo', color: '#12607a' }]
// resumida (opcional, la usa Mediciones): muestra arriba el último valor y cuánto cambió desde el
// primero, y con muchos registros dibuja solo la línea con el último punto marcado.
export default function GraficoEvolucion({ datos = [], series = [], unidad = 'kg', alto = 280, resumida = false }) {
  if (datos.length === 0) {
    return <Vacio>No hay datos para mostrar.</Vacio>;
  }

  const puntos = datos
    .map((d) => ({ ...d, tiempo: aTiempo(d.fecha) }))
    .sort((a, b) => a.tiempo - b.tiempo);

  const tiempos = puntos.map((p) => p.tiempo);
  const min = tiempos[0];
  const max = tiempos[tiempos.length - 1];
  // Con un solo punto, min === max: se abre un día de cada lado para que no quede pegado al borde
  const dominio = min === max ? [min - UN_DIA, max + UN_DIA] : [min, max];

  const resumen = resumida && series.length === 1 ? calcularResumen(puntos, series[0].clave) : null;
  const soloLinea = resumida && puntos.length > MUCHOS_PUNTOS;

  return (
    <div className="grafico">
      {resumen && (
        <p className="grafico-resumen">
          Último: <strong>{formatearValor(resumen.ultimo)} {unidad}</strong>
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
          <CartesianGrid stroke="#e3e8ec" vertical={false} />
          <XAxis
            dataKey="tiempo"
            type="number"
            scale="time"
            domain={dominio}
            ticks={tiempos}
            minTickGap={24}
            tickFormatter={(t) => formatearFechaCorta(aFecha(t))}
            tick={{ fontSize: 12 }}
            padding={{ left: 12, right: 12 }}
          />
          <YAxis tick={{ fontSize: 12 }} domain={['auto', 'auto']} unit={` ${unidad}`} width={70} />
          <Tooltip
            labelFormatter={(t) => formatearFecha(aFecha(t))}
            formatter={(valor, nombre) => [`${valor} ${unidad}`, nombre]}
          />
          {series.length > 1 && <Legend />}
          {series.map((s) => (
            <Line
              key={s.clave}
              type="linear"
              dataKey={s.clave}
              name={s.nombre}
              stroke={s.color}
              strokeWidth={2.5}
              dot={soloLinea ? soloElUltimo(puntos.length, s.color) : { r: 4 }}
              activeDot={{ r: 6 }}
              isAnimationActive={!resumida}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}