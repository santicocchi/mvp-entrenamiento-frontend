import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { deportistasService } from '../../services/deportistas.service';
import { medicionesService } from '../../services/mediciones.service';
import { sesionesService } from '../../services/sesiones.service';
import { useCarga } from '../../hooks/useCarga';
import { Cargando, MensajeError, Vacio } from '../../components/Estado';
import GraficoEvolucion from '../../components/GraficoEvolucion';
import Cumplimiento from '../../components/Cumplimiento';
import CalendarioConstancia from '../../components/sesiones/CalendarioConstancia';
import { formatearFecha, hoy, sumarDias } from '../../utils/fechas';

// US-12: asistencia (fecha, rutina, cumplimiento; sin series, RN17) + evolución del peso corporal
export default function DeportistaDetalle() {
  const { id } = useParams();
  const [rango, setRango] = useState({ desde: sumarDias(hoy(), -30), hasta: hoy() });

  const { datos: deportistas } = useCarga(() => deportistasService.listar());
  const deportista = deportistas?.find((d) => d.id === Number(id));

  // Por defecto, los últimos 30 días. El back valida el rango (desde ≤ hasta) y el vínculo (403).
  const asistencia = useCarga(() => sesionesService.asistencia(id, rango.desde, rango.hasta), [id, rango]);
  const mediciones = useCarga(() => medicionesService.listar({ deportistaId: id }), [id]);

  return (
    <section>
      <Link to="/entrenador/deportistas" className="volver">Volver a deportistas</Link>
      <h1>{deportista?.nombre ?? 'Deportista'}</h1>
      {deportista && (
        <p className="texto-suave">
          {deportista.planVigente
            ? `Plan vigente: ${deportista.planVigente.nombre}, del ${formatearFecha(deportista.planVigente.desde)} al ${formatearFecha(deportista.planVigente.hasta)}`
            : 'Sin plan vigente'}
        </p>
      )}

      <h2>Asistencia</h2>
      <div className="fila-formulario">
        <label className="campo">
          Desde
          <input type="date" value={rango.desde} max={rango.hasta} onChange={(e) => setRango({ ...rango, desde: e.target.value })} />
        </label>
        <label className="campo">
          Hasta
          <input type="date" value={rango.hasta} min={rango.desde} onChange={(e) => setRango({ ...rango, hasta: e.target.value })} />
        </label>
      </div>
      {asistencia.cargando && <Cargando />}
      <MensajeError>{asistencia.error?.message}</MensajeError>
      {asistencia.datos?.length === 0 && <Vacio>No entrenó en ese rango de fechas.</Vacio>}
      {asistencia.datos?.length > 0 && (
        <CalendarioConstancia sesiones={asistencia.datos} desde={rango.desde} hasta={rango.hasta} />
      )}
      {asistencia.datos?.length > 0 && (
        <div className="tabla-contenedor">
          <table className="tabla tabla-tarjetas">
            <thead><tr><th>Fecha</th><th>Rutina</th><th>Cumplimiento</th></tr></thead>
            <tbody>
              {asistencia.datos.map((a) => (
                <tr key={`${a.fecha}-${a.rutina}`}>
                  <td className="celda-titulo">{formatearFecha(a.fecha)}</td>
                  <td data-etiqueta="Rutina">{a.rutina}</td>
                  <td data-etiqueta="Cumplimiento"><Cumplimiento valor={a.cumplimiento} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Peso corporal</h2>
      {mediciones.cargando && <Cargando />}
      <MensajeError>{mediciones.error?.message}</MensajeError>
      {mediciones.datos?.length === 0 && <Vacio>Todavía no registró mediciones.</Vacio>}
      {mediciones.datos?.length > 0 && (
        <GraficoEvolucion
          datos={mediciones.datos}
          series={[{ clave: 'pesoCorporal', nombre: 'Peso corporal', color: '#12607a' }]}
          resumida
        />
      )}
    </section>
  );
}
