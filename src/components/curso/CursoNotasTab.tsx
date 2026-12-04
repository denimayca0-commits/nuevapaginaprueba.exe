import { useState } from 'react';
import {
  calcularCuadroCurso,
  calcularPromedioSeccionCurso,
  claveEntrega,
  NOMBRES_UNIDAD,
  NOTA_MINIMA_APROBACION,
  UNIDADES,
} from '../../../lib/notas';
import type {
  ActividadBase,
  Curso,
  EntregaEstudiante,
  EstudianteLista,
  ResumenCurso,
  RolUsuario,
  UnidadId,
} from '../../../lib/types';
import { ETIQUETA_CATEGORIA, ETIQUETA_ESTADO, formatearFechaCorta } from '../../utils/format';

interface CursoNotasTabProps {
  curso: Curso;
  rol: RolUsuario;
  estudiantes: EstudianteLista[];
  actividadesBase: ActividadBase[];
  entregas: Record<string, EntregaEstudiante>;
  resumenCursoEstudiante: ResumenCurso;
  onCalificarCelda: (
    actividad: ActividadBase,
    estudianteId: string,
    puntos: number | null
  ) => void;
}

export function CursoNotasTab({
  curso,
  rol,
  estudiantes,
  actividadesBase,
  entregas,
  resumenCursoEstudiante,
  onCalificarCelda,
}: CursoNotasTabProps) {
  const [unidadActiva, setUnidadActiva] = useState<UnidadId>(1);
  const [borradores, setBorradores] = useState<Record<string, string>>({});

  // --- VISTA ESTUDIANTE: desglose limpio por unidad ---
  if (rol === 'estudiante') {
    const resUnidad = resumenCursoEstudiante.unidades[unidadActiva];

    return (
      <div className="space-y-6">
        {/* Resumen superior compacto en una línea */}
        <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b aw-divider">
          <div className="tabular-nums text-sm" style={{ color: 'var(--text-secondary)' }}>
            Promedio del curso:{' '}
            <span
              className="font-semibold"
              style={{
                color: resumenCursoEstudiante.aprobado
                  ? 'var(--text-primary)'
                  : 'var(--status-risk-text)',
              }}
            >
              {resumenCursoEstudiante.promedioFinal.toFixed(1)} pts
            </span>
            <span className="mx-2" style={{ color: 'var(--border-strong)' }} aria-hidden="true">·</span>
            <span
              className="font-medium"
              style={{
                color: resumenCursoEstudiante.aprobado
                  ? 'var(--status-ok-text)'
                  : 'var(--status-risk-text)',
              }}
            >
              {resumenCursoEstudiante.aprobado
                ? 'Aprobado'
                : `En riesgo (faltan ${resumenCursoEstudiante.puntosFaltantesParaAprobar.toFixed(1)} pts para aprobar)`}
            </span>
          </div>

          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Nota mínima de aprobación: {NOTA_MINIMA_APROBACION} pts
          </span>
        </div>

        {/* Selector de unidades con nota de cada unidad */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {UNIDADES.map((u) => {
            const ru = resumenCursoEstudiante.unidades[u];
            const seleccionada = u === unidadActiva;
            const enProgreso =
              ru.tieneCalificaciones && ru.puntajeEvaluado < ru.puntajeMaximoTotal;
            return (
              <button
                key={u}
                type="button"
                onClick={() => setUnidadActiva(u)}
                aria-pressed={seleccionada}
                className="rounded-[5px] border px-3 py-2 text-left transition-colors"
                style={{
                  borderColor: seleccionada ? 'var(--brand-primary)' : 'var(--border-subtle)',
                  backgroundColor: seleccionada ? 'var(--brand-primary-soft)' : 'var(--bg-surface)',
                }}
              >
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {NOMBRES_UNIDAD[u]}
                </div>
                <div
                  className="tabular-nums mt-0.5 text-base font-semibold"
                  style={{
                    color: !ru.tieneCalificaciones
                      ? 'var(--text-muted)'
                      : ru.aprobado
                        ? 'var(--text-primary)'
                        : 'var(--status-risk-text)',
                  }}
                >
                  {ru.tieneCalificaciones ? `${ru.nota.toFixed(1)}` : '—'}
                </div>
                <div className="tabular-nums text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {!ru.tieneCalificaciones
                    ? 'Sin calificar'
                    : enProgreso
                      ? `de ${ru.puntajeEvaluado} eval.`
                      : ru.aprobado
                        ? 'Aprobada'
                        : `Faltan ${ru.puntosFaltantesParaAprobar.toFixed(1)}`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Tabla de actividades de la unidad seleccionada */}
        <div className="overflow-x-auto">
          {resUnidad.actividades.length === 0 ? (
            <p className="py-6 text-sm" style={{ color: 'var(--text-muted)' }}>
              No hay actividades asignadas en {NOMBRES_UNIDAD[unidadActiva]}.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b aw-divider text-xs" style={{ color: 'var(--text-muted)' }}>
                  <th className="py-2.5 pr-4 font-medium">Actividad</th>
                  <th className="py-2.5 px-3 font-medium">Tipo</th>
                  <th className="py-2.5 px-3 font-medium">Entrega</th>
                  <th className="py-2.5 px-3 font-medium">Estado</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Punteo</th>
                </tr>
              </thead>
              <tbody className="divide-y aw-divider">
                {resUnidad.actividades.map((act) => (
                  <tr key={act.id}>
                    <td className="py-2.5 pr-4">
                      <div className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {act.titulo}
                      </div>
                      {act.retroalimentacion && (
                        <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                          {act.retroalimentacion}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {ETIQUETA_CATEGORIA[act.categoria]}
                    </td>
                    <td className="tabular-nums py-2.5 px-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {formatearFechaCorta(act.fechaEntrega)}
                    </td>
                    <td
                      className="py-2.5 px-3 text-xs font-medium"
                      style={{
                        color:
                          act.estado === 'calificada'
                            ? 'var(--status-ok-text)'
                            : act.estado === 'entregada'
                              ? 'var(--status-info-text)'
                              : 'var(--status-warn-text)',
                      }}
                    >
                      {ETIQUETA_ESTADO[act.estado]}
                    </td>
                    <td className="tabular-nums py-2.5 pl-3 text-right font-medium" style={{ color: 'var(--text-primary)' }}>
                      {act.puntosObtenidos !== null ? act.puntosObtenidos : '—'}
                      <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                        {' '}
                        / {act.puntajeMaximo}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 aw-divider">
                  <td colSpan={4} className="py-3 pr-4 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Total {NOMBRES_UNIDAD[unidadActiva]} (máx. {resUnidad.puntajeMaximoTotal} pts)
                  </td>
                  <td
                    className="tabular-nums py-3 pl-3 text-right text-sm font-semibold"
                    style={{
                      color: !resUnidad.tieneCalificaciones
                        ? 'var(--text-muted)'
                        : resUnidad.aprobado
                          ? 'var(--status-ok-text)'
                          : 'var(--status-risk-text)',
                    }}
                  >
                    {resUnidad.tieneCalificaciones ? `${resUnidad.nota.toFixed(1)} pts` : '—'}
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>
    );
  }

  // --- VISTA PROFESOR: cuadro tipo hoja de cálculo editable ---
  const actividadesUnidad = actividadesBase.filter(
    (a) => a.cursoId === curso.id && a.unidad === unidadActiva
  );
  const filasCuadro = calcularCuadroCurso(
    curso,
    estudiantes,
    actividadesBase,
    entregas,
    unidadActiva
  );
  const promedioSeccion = calcularPromedioSeccionCurso(filasCuadro);
  const enRiesgoCount = filasCuadro.filter((f) => !f.resumenCurso.aprobado).length;

  const confirmarCelda = (act: ActividadBase, estudianteId: string, key: string) => {
    const raw = borradores[key];
    if (raw === undefined) return;
    if (raw.trim() === '') {
      onCalificarCelda(act, estudianteId, null);
    } else {
      const val = Number(raw);
      if (Number.isFinite(val)) {
        onCalificarCelda(act, estudianteId, val);
      }
    }
    setBorradores((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Selector de unidad y resumen de sección */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1">
          {UNIDADES.map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnidadActiva(u)}
              className="rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: unidadActiva === u ? 'var(--brand-primary)' : 'transparent',
                color: unidadActiva === u ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {NOMBRES_UNIDAD[u]}
            </button>
          ))}
        </div>

        <div className="tabular-nums text-xs" style={{ color: 'var(--text-secondary)' }}>
          Promedio sección:{' '}
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            {promedioSeccion.toFixed(1)}
          </span>
          <span className="mx-2" style={{ color: 'var(--border-strong)' }} aria-hidden="true">·</span>
          <span style={{ color: enRiesgoCount > 0 ? 'var(--status-risk-text)' : 'var(--text-muted)' }}>
            {enRiesgoCount} bajo 60 pts
          </span>
        </div>
      </div>

      {/* Cuadro tipo hoja de cálculo */}
      {actividadesUnidad.length === 0 ? (
        <p className="py-8 text-sm border-t aw-divider" style={{ color: 'var(--text-muted)' }}>
          No hay actividades creadas en {NOMBRES_UNIDAD[unidadActiva]}. Crea una en la pestaña Tareas.
        </p>
      ) : (
        <div className="aw-panel overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr
                className="border-b aw-divider"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
              >
                <th className="sticky left-0 z-10 py-2.5 px-3 font-semibold min-w-[200px]" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                  Estudiante
                </th>
                {actividadesUnidad.map((act) => (
                  <th
                    key={act.id}
                    className="py-2.5 px-2.5 text-right font-medium min-w-[115px] border-l aw-divider"
                    title={act.titulo}
                  >
                    <div className="truncate max-w-[140px] ml-auto" style={{ color: 'var(--text-primary)' }}>
                      {act.titulo}
                    </div>
                    <div className="tabular-nums text-[11px] font-normal" style={{ color: 'var(--text-muted)' }}>
                      {ETIQUETA_CATEGORIA[act.categoria]} · /{act.puntajeMaximo}
                    </div>
                  </th>
                ))}
                <th className="py-2.5 px-3 text-right font-semibold min-w-[88px] border-l aw-divider">
                  Total U{unidadActiva}
                </th>
                <th className="py-2.5 px-3 text-right font-semibold min-w-[96px] border-l aw-divider">
                  Promedio
                </th>
              </tr>
            </thead>
            <tbody className="divide-y aw-divider">
              {filasCuadro.map((fila) => {
                const totalUnidad = fila.unidadActual;
                const promedio = fila.resumenCurso.promedioFinal;
                const unidadBaja = totalUnidad.tieneCalificaciones && !totalUnidad.aprobado;
                const promedioBajo = !fila.resumenCurso.aprobado;

                return (
                  <tr key={fila.estudiante.id} className="hover:bg-[var(--bg-subtle)]/40">
                    <td
                      className="sticky left-0 z-10 py-2 px-3"
                      style={{ backgroundColor: 'var(--bg-surface)' }}
                    >
                      <div className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {fila.estudiante.nombreCompleto}
                      </div>
                      <div className="tabular-nums text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {fila.estudiante.carnet}
                      </div>
                    </td>

                    {actividadesUnidad.map((act) => {
                      const key = claveEntrega(act.id, fila.estudiante.id);
                      const ent = entregas[key];
                      const val =
                        borradores[key] !== undefined
                          ? borradores[key]
                          : ent?.puntosObtenidos !== null && ent?.puntosObtenidos !== undefined
                            ? String(ent.puntosObtenidos)
                            : '';

                      return (
                        <td key={act.id} className="py-1.5 px-2 text-right border-l aw-divider">
                          <input
                            type="number"
                            min={0}
                            max={act.puntajeMaximo}
                            step="0.5"
                            aria-label={`${act.titulo} de ${fila.estudiante.nombreCompleto}`}
                            value={val}
                            onChange={(e) => {
                              const nextStr = e.target.value;
                              setBorradores((prev) => ({ ...prev, [key]: nextStr }));
                              if (nextStr.trim() === '') {
                                onCalificarCelda(act, fila.estudiante.id, null);
                              } else {
                                const parsed = Number(nextStr);
                                if (Number.isFinite(parsed) && parsed >= 0 && parsed <= act.puntajeMaximo) {
                                  onCalificarCelda(act, fila.estudiante.id, parsed);
                                }
                              }
                            }}
                            onBlur={() => confirmarCelda(act, fila.estudiante.id, key)}
                            placeholder="—"
                            className="aw-input tabular-nums w-16 px-2 py-1 text-right text-xs"
                          />
                        </td>
                      );
                    })}

                    <td
                      className="tabular-nums py-2 px-3 text-right font-semibold border-l aw-divider"
                      style={{
                        backgroundColor: unidadBaja ? 'var(--status-risk-bg)' : 'transparent',
                        color: !totalUnidad.tieneCalificaciones
                          ? 'var(--text-muted)'
                          : unidadBaja
                            ? 'var(--status-risk-text)'
                            : 'var(--text-primary)',
                      }}
                    >
                      {totalUnidad.tieneCalificaciones ? totalUnidad.nota.toFixed(1) : '—'}
                    </td>

                    <td
                      className="tabular-nums py-2 px-3 text-right font-semibold border-l aw-divider whitespace-nowrap"
                      style={{
                        backgroundColor: promedioBajo ? 'var(--status-risk-bg)' : 'transparent',
                        color: promedioBajo
                          ? 'var(--status-risk-text)'
                          : 'var(--status-ok-text)',
                      }}
                    >
                      {promedio.toFixed(1)}
                      {promedioBajo && (
                        <span className="ml-1 text-[10px] font-medium">(&lt;60)</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
