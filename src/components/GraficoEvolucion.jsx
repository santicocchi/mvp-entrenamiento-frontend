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

// Gráfico de líneas genérico para evoluciones por fecha.
// El eje X es de tiempo real: la distancia entre puntos es proporcional a los días que pasaron.
// series: [{ clave: 'pesoMaximo', nombre: 'Peso máximo', color: '#12607a' }]
export default function GraficoEvolucion({ datos = [], series = [], unidad = 'kg', alto = 280 }) {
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

  return (
    <div className="grafico">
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
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}