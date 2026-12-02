import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { useAuth, rutaInicialPorRol } from '../../context/AuthContext';
import {
  ANIMACION,
  aTiempo,
  dominioDeTiempo,
  etiquetaEje,
  marcasDeTiempo,
  prefiereMenosMovimiento,
  puedeMedir,
} from '../../components/graficos/comunes';

// Página de entrada pública: qué hace la app y acceso al login.
// La muestra de la derecha es ilustrativa (no viene del back).

const ENTRENADOR = [
  'Vincula a sus deportistas con el email de cada uno.',
  'Arma planes con rutinas y ejercicios: series, repeticiones y RIR de cada uno. Los puede duplicar y modificar.',
  'Asigna el plan a un deportista con fecha de inicio y de fin.',
  'Ve la asistencia y el peso corporal de cada deportista.',
];

const DEPORTISTA = [
  'Ve su plan vigente y qué le toca en cada rutina.',
  'Registra cada serie desde el celular, con lo que hizo la última vez a la vista.',
  'Ve un aviso cuando logra un récord personal.',
  'Sigue su progreso por ejercicio y la evolución de su peso corporal.',
];

const SERIES_MUESTRA = [
  { numero: 1, peso: '60', repeticiones: 8, rir: 2 },
  { numero: 2, peso: '62,5', repeticiones: 8, rir: 2 },
  { numero: 3, peso: '65', repeticiones: 8, rir: 1, record: true },
];

// Cumplimiento de 4 semanas para el mini calendario (0 = no entrenó)
const SEMANAS_MUESTRA = [
  100, 0, 92, 0, 100, 0, 0, 67, 0, 100, 0, 100, 0, 0, 100, 0, 45, 0, 100, 0, 0, 92, 0, 100, 0, 100,
  0, 0,
];

// Peso máximo de sentadilla por sesión, con días de separación distintos (el eje es de tiempo real)
const PROGRESO_MUESTRA = [
  ['2026-09-01', 55],
  ['2026-09-04', 57.5],
  ['2026-09-08', 57.5],
  ['2026-09-15', 60],
  ['2026-09-18', 60],
  ['2026-09-29', 62.5],
  ['2026-10-06', 62.5],
  ['2026-10-13', 65],
].map(([fecha, valor]) => ({ fecha, valor, tiempo: aTiempo(fecha) }));

const TIEMPOS_MUESTRA = PROGRESO_MUESTRA.map((p) => p.tiempo);
const PRIMERO = PROGRESO_MUESTRA[0];
const ULTIMO = PROGRESO_MUESTRA[PROGRESO_MUESTRA.length - 1];
const DIAS_ENTRENADOS = SEMANAS_MUESTRA.filter((c) => c > 0).length;

// Un punto por sesión; el último, más grande y con aro, como en Progreso
function PuntoMuestra({ cx, cy, index }) {
  const ultimo = index === PROGRESO_MUESTRA.length - 1;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={ultimo ? 5 : 3}
      fill={ultimo ? 'currentColor' : undefined}
      stroke="currentColor"
      strokeWidth={2}
      className={ultimo ? 'grafico-punto-final' : 'grafico-punto'}
    />
  );
}

function GraficoMuestra() {
  return (
    <div className="grafico inicio-muestra-grafico">
      <div className="inicio-muestra-fila">
        <span className="inicio-muestra-rotulo">Peso máximo</span>
        <span>
          <strong className="inicio-muestra-numero">{ULTIMO.valor} kg</strong>
          <span className="inicio-muestra-cambio">
            +{ULTIMO.valor - PRIMERO.valor} kg desde el {etiquetaEje(PRIMERO.tiempo)}
          </span>
        </span>
      </div>
      {puedeMedir() && (
        <ResponsiveContainer width="100%" height={130}>
          <AreaChart data={PROGRESO_MUESTRA} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
            <defs>
              <linearGradient id="inicio-degradado" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity={0.45} />
                <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="tiempo"
              type="number"
              scale="time"
              domain={dominioDeTiempo(TIEMPOS_MUESTRA)}
              ticks={marcasDeTiempo(TIEMPOS_MUESTRA, 4)}
              tickFormatter={etiquetaEje}
              tick={{ fontSize: 11 }}
              tickLine={false}
              padding={{ left: 8, right: 8 }}
            />
            <YAxis hide domain={['dataMin - 4', 'dataMax + 2']} />
            <Area
              type="monotone"
              dataKey="valor"
              stroke="currentColor"
              strokeWidth={2.5}
              fill="url(#inicio-degradado)"
              dot={<PuntoMuestra />}
              activeDot={false}
              isAnimationActive={!prefiereMenosMovimiento()}
              animationDuration={ANIMACION.duracion * 1.6}
              animationEasing={ANIMACION.curva}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

const nivelMuestra = (c) =>
  c === 0 ? undefined : c >= 100 ? 'completo' : c >= 50 ? 'medio' : 'bajo';

function Muestra() {
  return (
    <div
      className="inicio-muestra"
      role="img"
      aria-label="Ejemplo de la app: tres series de sentadilla, la última con récord personal"
    >
      <div className="inicio-muestra-cabecera">
        <span className="inicio-muestra-ejercicio">Sentadilla con barra</span>
        <span className="inicio-muestra-contador">3 de 4 series</span>
      </div>
      <ol className="inicio-muestra-series">
        {SERIES_MUESTRA.map((s) => (
          <li key={s.numero} className={s.record ? 'inicio-muestra-record' : undefined}>
            <span className="numero-serie">{s.numero}</span>
            <span className="inicio-muestra-valores">
              {s.peso} kg × {s.repeticiones}
            </span>
            <span className="inicio-muestra-rir">RIR {s.rir}</span>
            {s.record && <span className="insignia-pr">PR</span>}
          </li>
        ))}
      </ol>

      <GraficoMuestra />

      <div className="inicio-muestra-constancia">
        <div className="inicio-muestra-fila">
          <span className="inicio-muestra-rotulo">Últimas 4 semanas</span>
          <span className="inicio-muestra-cambio">{DIAS_ENTRENADOS} días entrenados</span>
        </div>
        <div className="inicio-muestra-calendario">
          {SEMANAS_MUESTRA.map((c, i) => (
            <span key={i} data-nivel={nivelMuestra(c)} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Inicio() {
  const { usuario } = useAuth();

  return (
    <div className="inicio">
      <header className="inicio-barra">
        <span className="marca">MVP Entrenamiento</span>
        {usuario ? (
          <Link to={rutaInicialPorRol(usuario.rol)} className="boton-texto">
            Ir a mi cuenta
          </Link>
        ) : (
          <Link to="/login" className="boton-texto">
            Ingresar
          </Link>
        )}
      </header>

      <main>
        <section className="inicio-principal">
          <div className="inicio-texto">
            <h1 className="inicio-titulo">Planes de entrenamiento y registro de series</h1>
            <p className="inicio-bajada">
              Para entrenadores y deportistas de gimnasio. El deportista anota cada serie desde el
              celular y ve cómo progresa en cada ejercicio.
            </p>
            <div className="grupo-botones">
              {usuario ? (
                <Link to={rutaInicialPorRol(usuario.rol)} className="boton">
                  Ir a mi cuenta
                </Link>
              ) : (
                <>
                  <Link to="/login" className="boton">
                    Ingresar
                  </Link>
                  <Link to="/registro" className="boton-secundario">
                    Crear cuenta
                  </Link>
                </>
              )}
            </div>
          </div>
          <Muestra />
        </section>

        <section className="inicio-roles">
          <div>
            <h2>Para el entrenador</h2>
            <ul className="inicio-lista">
              {ENTRENADOR.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Para el deportista</h2>
            <ul className="inicio-lista">
              {DEPORTISTA.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="inicio-pie">Proyecto 3, Grupo 7</footer>
    </div>
  );
}
