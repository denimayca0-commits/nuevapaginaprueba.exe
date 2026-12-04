import { useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  NOMBRES_UNIDAD,
  NOTA_MINIMA_APROBACION,
  PUNTAJE_MAXIMO_UNIDAD,
  UNIDADES,
} from '../../lib/notas';
import type {
  CategoriaActividad,
  ResumenGeneralEstudiante,
  UnidadId,
} from '../../lib/types';

interface NotasViewProps {
  resumen: ResumenGeneralEstudiante;
  cursoSeleccionadoInicial: string;
  hayCambiosPersonalizados: boolean;
  onCambiarPunteo: (actividadId: string, nuevoPunteo: number | null) => void;
  onRestablecer: () => void;
}

const ETIQUETA_CATEGORIA: Record<CategoriaActividad, string> = {
  tarea: 'Tareas',
  laboratorio: 'Laboratorio',
  proyecto: 'Proyecto',
  examen: 'Examen',
};

export function NotasView({
  resumen,
  cursoSeleccionadoInicial,
  hayCambiosPersonalizados,
  onCambiarPunteo,
  onRestablecer,
}: NotasViewProps) {
  const [cursoIdActivo, setCursoIdActivo] = useState<string>(
    cursoSeleccionadoInicial || resumen.resumenPorCurso[0]?.curso.id || ''
  );
  const [unidadActiva, setUnidadActiva] = useState<UnidadId>(1);

  const resumenCurso =
    resumen.resumenPorCurso.find((r) => r.curso.id === cursoIdActivo) ??
    resumen.resumenPorCurso[0];

  if (!resumenCurso) return null;

  const detalleUnidad = resumenCurso.unidades[unidadActiva];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Cuadro automático de notas
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Cada unidad suma sobre {PUNTAJE_MAXIMO_UNIDAD} puntos a partir de sus actividades. Nota mínima de aprobación:{' '}
            <strong className="tabular-nums">{NOTA_MINIMA_APROBACION} pts</strong>.
          </p>
        </div>

        {hayCambiosPersonalizados && (
          <button
            type="button"
            onClick={onRestablecer}
            className="aw-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restablecer punteos originales
          </button>
        )}
      </div>

      {/* Cuadro consolidado por curso y por unidad */}
      <section className="aw-card overflow-hidden">
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Resumen por curso y unidad (Bimestres I – IV)
          </h3>
          <span className="tabular-nums text-xs font-semibold" style={{ color: 'var(--brand-primary-text)' }}>
            Promedio general: {resumen.promedioGeneral.toFixed(1)} pts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                className="text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-secondary)',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <th className="px-4 py-3">Curso</th>
                {UNIDADES.map((u) => (
                  <th key={u} className="px-3 py-3 text-right whitespace-nowrap">
                    {NOMBRES_UNIDAD[u]}
                  </th>
                ))}
                <th className="px-3 py-3 text-right whitespace-nowrap">Promedio</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Estado</th>
              </tr>
            </thead>
            <tbody>
              {resumen.resumenPorCurso.map((item) => {
                const seleccionado = item.curso.id === resumenCurso.curso.id;
                return (
                  <tr
                    key={item.curso.id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      backgroundColor: seleccionado ? 'var(--brand-primary-soft)' : 'transparent',
                    }}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setCursoIdActivo(item.curso.id)}
                        className="text-left"
                      >
                        <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {item.curso.nombre}
                        </div>
                        <div className="tabular-nums text-xs" style={{ color: 'var(--text-muted)' }}>
                          {item.curso.codigo} · {item.curso.catedratico}
                        </div>
                      </button>
                    </td>

                    {UNIDADES.map((u) => {
                      const resU = item.unidades[u];
                      const enCurso =
                        resU.tieneCalificaciones &&
                        resU.puntajeEvaluado < resU.puntajeMaximoTotal;
                      return (
                        <td
                          key={u}
                          className="tabular-nums px-3 py-3 text-right font-medium"
                          style={{
                            color: !resU.tieneCalificaciones
                              ? 'var(--text-muted)'
                              : resU.aprobado
                                ? 'var(--text-primary)'
                                : enCurso
                                  ? 'var(--status-warn-text)'
                                  : 'var(--status-risk-text)',
                          }}
                        >
                          {resU.tieneCalificaciones ? (
                            <div>
                              <span>{resU.nota.toFixed(0)}</span>
                              {enCurso && (
                                <span
                                  className="block text-[10px] font-normal"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  de {resU.puntajeEvaluado} eval.
                                </span>
                              )}
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                      );
                    })}

                    <td
                      className="tabular-nums px-3 py-3 text-right text-base font-bold"
                      style={{
                        color: item.aprobado
                          ? 'var(--brand-primary-text)'
                          : 'var(--status-risk-text)',
                      }}
                    >
                      {item.promedioFinal.toFixed(1)}
                    </td>

                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {item.aprobado ? (
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold"
                          style={{ color: 'var(--status-ok-text)' }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Aprobado
                        </span>
                      ) : (
                        <div className="text-right">
                          <span
                            className="inline-flex items-center gap-1 text-xs font-semibold"
                            style={{ color: 'var(--status-risk-text)' }}
                          >
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            En riesgo
                          </span>
                          <div
                            className="tabular-nums text-[11px] font-medium"
                            style={{ color: 'var(--status-warn-text)' }}
                          >
                            Faltan {item.puntosFaltantesParaAprobar.toFixed(1)} pts
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Desglose interactivo de actividades por curso y unidad */}
      <section className="aw-card overflow-hidden">
        <div
          className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--accent-gold-text)' }}>
              Desglose automático por actividades · {resumenCurso.curso.codigo}
            </p>
            <h3 className="font-editorial mt-0.5 text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {resumenCurso.curso.nombre}
            </h3>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              Ajusta cualquier punteo de actividad para ver cómo se recalculan al instante la unidad, el promedio y el resumen de Inicio.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg p-1"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
            role="tablist"
            aria-label="Seleccionar unidad"
          >
            {UNIDADES.map((u) => {
              const activa = u === unidadActiva;
              return (
                <button
                  key={u}
                  type="button"
                  role="tab"
                  aria-selected={activa}
                  onClick={() => setUnidadActiva(u)}
                  className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: activa ? 'var(--brand-primary)' : 'transparent',
                    color: activa ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {NOMBRES_UNIDAD[u]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Estado de la unidad seleccionada */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-sm"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
            <span style={{ color: 'var(--text-secondary)' }}>
              Total de {NOMBRES_UNIDAD[unidadActiva]}:{' '}
              <strong
                className="tabular-nums text-sm"
                style={{
                  color: !detalleUnidad.tieneCalificaciones
                    ? 'var(--text-muted)'
                    : detalleUnidad.aprobado
                      ? 'var(--status-ok-text)'
                      : 'var(--status-risk-text)',
                }}
              >
                {detalleUnidad.tieneCalificaciones
                  ? `${detalleUnidad.nota.toFixed(1)} / ${PUNTAJE_MAXIMO_UNIDAD} pts`
                  : 'Sin actividades calificadas'}
              </strong>
            </span>
            {detalleUnidad.tieneCalificaciones && (
              <span
                className="font-semibold"
                style={{
                  color: detalleUnidad.aprobado
                    ? 'var(--status-ok-text)'
                    : 'var(--status-warn-text)',
                }}
              >
                {detalleUnidad.aprobado
                  ? 'Unidad aprobada'
                  : `En riesgo · Faltan ${detalleUnidad.puntosFaltantesParaAprobar.toFixed(1)} pts para aprobar`}
              </span>
            )}
          </div>

          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Promedio del curso:{' '}
            <strong
              className="tabular-nums text-sm"
              style={{
                color: resumenCurso.aprobado
                  ? 'var(--brand-primary-text)'
                  : 'var(--status-risk-text)',
              }}
            >
              {resumenCurso.promedioFinal.toFixed(1)} pts
            </strong>
          </div>
        </div>

        {/* Tabla de actividades de la unidad */}
        {detalleUnidad.actividades.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            Aún no hay actividades asignadas en {NOMBRES_UNIDAD[unidadActiva]} para este curso.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr
                  className="text-xs font-semibold"
                  style={{
                    color: 'var(--text-secondary)',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-3 py-3">Actividad</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Máximo</th>
                  <th className="w-36 px-4 py-3 text-right whitespace-nowrap">Obtenido</th>
                </tr>
              </thead>
              <tbody>
                {detalleUnidad.actividades.map((act) => (
                  <tr
                    key={act.id}
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <td
                      className="px-4 py-3 text-xs font-semibold whitespace-nowrap"
                      style={{ color: 'var(--accent-gold-text)' }}
                    >
                      {ETIQUETA_CATEGORIA[act.categoria]}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {act.titulo}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Estado:{' '}
                        {act.estado === 'calificada'
                          ? 'Calificada'
                          : act.estado === 'entregada'
                            ? 'Entregada (pendiente de nota)'
                            : 'Pendiente'}
                      </div>
                    </td>
                    <td
                      className="tabular-nums px-3 py-3 text-right font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {act.puntajeMaximo} pts
                    </td>
                    <td className="px-4 py-3 text-right">
                      <input
                        type="number"
                        min={0}
                        max={act.puntajeMaximo}
                        step={1}
                        aria-label={`Punteo obtenido en ${act.titulo}`}
                        placeholder="—"
                        value={act.puntosObtenidos ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === '') {
                            onCambiarPunteo(act.id, null);
                            return;
                          }
                          const num = Number(raw);
                          if (!Number.isNaN(num)) {
                            onCambiarPunteo(act.id, num);
                          }
                        }}
                        className="aw-input tabular-nums ml-auto block w-24 px-2.5 py-1.5 text-right text-sm font-semibold"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ backgroundColor: 'var(--bg-subtle)' }}>
                  <td
                    colSpan={2}
                    className="px-4 py-3 text-xs font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Suma automática de {NOMBRES_UNIDAD[unidadActiva]}
                  </td>
                  <td
                    className="tabular-nums px-3 py-3 text-right text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {detalleUnidad.puntajeMaximoTotal} pts
                  </td>
                  <td
                    className="tabular-nums px-4 py-3 text-right text-base font-bold"
                    style={{
                      color: !detalleUnidad.tieneCalificaciones
                        ? 'var(--text-muted)'
                        : detalleUnidad.aprobado
                          ? 'var(--status-ok-text)'
                          : 'var(--status-risk-text)',
                    }}
                  >
                    {detalleUnidad.tieneCalificaciones ? `${detalleUnidad.nota.toFixed(1)} pts` : '—'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
