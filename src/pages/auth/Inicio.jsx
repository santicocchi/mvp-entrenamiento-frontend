import { Link } from 'react-router-dom';
import { useAuth, rutaInicialPorRol } from '../../context/AuthContext';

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

      <svg className="inicio-muestra-grafico" viewBox="0 0 300 90" preserveAspectRatio="none">
        <defs>
          <linearGradient id="inicio-degradado" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.45" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 74 C 30 70, 50 66, 75 62 S 120 60, 150 48 S 200 40, 225 30 S 270 18, 300 10 L 300 90 L 0 90 Z"
          fill="url(#inicio-degradado)"
        />
        <path
          d="M0 74 C 30 70, 50 66, 75 62 S 120 60, 150 48 S 200 40, 225 30 S 270 18, 300 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="inicio-muestra-calendario">
        {SEMANAS_MUESTRA.map((c, i) => (
          <span key={i} data-nivel={nivelMuestra(c)} />
        ))}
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
