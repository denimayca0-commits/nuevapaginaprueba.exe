import { useState } from 'react';
import {
  NOMBRES_UNIDAD,
  NOTA_MINIMA_APROBACION,
  UNIDADES,
} from '../../lib/notas';
import type { ResumenGeneralEstudiante, TabCurso, UnidadId } from '../../lib/types';
import { ETIQUETA_CATEGORIA, ETIQUETA_ESTADO, formatearFechaCorta } from '../utils/format';

interface NotasViewProps {
  resumen: ResumenGeneralEstudiante;
  onAbrirCurso: (codigoCurso: string, tab?: TabCurso) => void;
}

export function NotasView({ resumen, onAbrirCurso }: NotasViewProps) {
  const [cursoIdSel, setCursoIdSel] = useState<string>(
    resumen.resumenPorCurso[0]?.curso.id ?? ''
  );
  const [unidadSel, setUnidadSel] = useState<UnidadId>(1);

  const resumenSel =
    resumen.resumenPorCurso.find((r) => r.curso.id === cursoIdSel) ??
    resumen.resumenPorCurso[0];

  const unidadDetalle = resumenSel?.unidades[unidadSel];

  return (
    <div className="space-y-8">
      <header className="pb-4 border-b aw-divider">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Notas
        </h1>
        <p className="tabular-nums mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Promedio general{' '}
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            {resumen.promedioGeneral.toFixed(1)}
          </span>
          <span className="mx-2" style={{ color: 'var(--border-strong)' }} aria-hidden="true">·</span>
          {resumen.cursosAprobados} de {resumen.cursosTotales} cursos aprobados
          <span className="mx-2" style={{ color: 'var(--border-strong)' }} aria-hidden="true">·</span>
          Nota mínima {NOTA_MINIMA_APROBACION} pts
        </p>
      </header>

      {/* Cuadro consolidado por curso y por unidad */}
      <section className="space-y-2.5">
        <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          Cuadro de calificaciones
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b aw-divider text-xs" style={{ color: 'var(--text-muted)' }}>
                <th className="py-2.5 pr-4 font-medium">Curso</th>
                {UNIDADES.map((u) => (
                  <th key={u} className="py-2.5 px-3 text-right font-medium whitespace-nowrap">
                    U{u}
                  </th>
                ))}
                <th className="py-2.5 px-3 text-right font-medium">Promedio</th>
                <th className="py-2.5 pl-3 text-right font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y aw-divider">
              {resumen.resumenPorCurso.map((r) => {
                const activo = r.curso.id === resumenSel?.curso.id;
                return (
                  <tr
                    key={r.curso.id}
                    className="transition-colors"
                    style={{
                      backgroundColor: activo ? 'var(--bg-subtle)' : 'transparent',
                    }}
                  >
                    <td className="py-2.5 pr-4">
                      <button
                        type="button"
                        onClick={() => setCursoIdSel(r.curso.id)}
                        className="text-left hover:underline"
                      >
                        <span
                          className="mr-2 text-xs font-semibold"
                          style={{ color: 'var(--brand-primary-text)' }}
                        >
                          {r.curso.codigo}
                        </span>
                        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                          {r.curso.nombre}
                        </span>
                      </button>
                    </td>

                    {UNIDADES.map((u) => {
                      const ru = r.unidades[u];
                      const parcial =
                        ru.tieneCalificaciones && ru.puntajeEvaluado < ru.puntajeMaximoTotal;
                      return (
                        <td
                          key={u}
                          className="tabular-nums py-2.5 px-3 text-right text-xs"
                          style={{
                            color: !ru.tieneCalificaciones
                              ? 'var(--text-muted)'
                              : ru.aprobado
                                ? 'var(--text-primary)'
                                : 'var(--status-risk-text)',
                          }}
                        >
                          {ru.tieneCalificaciones ? (
                            <div>
                              <span className="font-medium">{ru.nota.toFixed(1)}</span>
                              {parcial && (
                                <div
                                  className="text-[10px]"
                                  style={{ color: 'var(--status-warn-text)' }}
                                >
                                  de {ru.puntajeEvaluado} eval.
                                </div>
                              )}
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                      );
                    })}

                    <td
                      className="tabular-nums py-2.5 px-3 text-right font-semibold"
                      style={{
                        color: r.aprobado ? 'var(--text-primary)' : 'var(--status-risk-text)',
                      }}
                    >
                      {r.promedioFinal.toFixed(1)}
                    </td>

                    <td className="py-2.5 pl-3 text-right text-xs font-medium whitespace-nowrap">
                      <span
                        style={{
                          color: r.aprobado
                            ? 'var(--status-ok-text)'
                            : 'var(--status-risk-text)',
                        }}
                      >
                        {r.aprobado
                          ? 'Aprobado'
                          : `En riesgo · faltan ${r.puntosFaltantesParaAprobar.toFixed(1)}`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Desglose por unidad del curso seleccionado */}
      {resumenSel && unidadDetalle && (
        <section className="space-y-4 pt-4 border-t aw-divider">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                Desglose: {resumenSel.curso.codigo} · {resumenSel.curso.nombre}
              </h2>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                {resumenSel.curso.catedratico}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAbrirCurso(resumenSel.curso.codigo, 'notas')}
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--brand-primary-text)' }}
            >
              Abrir página del curso
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {UNIDADES.map((u) => {
              const ru = resumenSel.unidades[u];
              const activa = u === unidadSel;
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnidadSel(u)}
                  className="tabular-nums rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: activa ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                    color: activa ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {NOMBRES_UNIDAD[u]}
                  {ru.tieneCalificaciones ? ` · ${ru.nota.toFixed(1)}` : ''}
                </button>
              );
            })}
          </div>

          {unidadDetalle.actividades.length === 0 ? (
            <p className="py-5 text-sm" style={{ color: 'var(--text-muted)' }}>
              No hay actividades registradas en {NOMBRES_UNIDAD[unidadSel]}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b aw-divider text-xs" style={{ color: 'var(--text-muted)' }}>
                    <th className="py-2 pr-4 font-medium">Actividad</th>
                    <th className="py-2 px-3 font-medium">Tipo</th>
                    <th className="py-2 px-3 font-medium">Entrega</th>
                    <th className="py-2 px-3 font-medium">Estado</th>
                    <th className="py-2 pl-3 text-right font-medium">Punteo</th>
                  </tr>
                </thead>
                <tbody className="divide-y aw-divider">
                  {unidadDetalle.actividades.map((act) => (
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
                    <td colSpan={4} className="py-2.5 pr-4 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      Total {NOMBRES_UNIDAD[unidadSel]} (máx. {unidadDetalle.puntajeMaximoTotal} pts)
                    </td>
                    <td
                      className="tabular-nums py-2.5 pl-3 text-right text-sm font-semibold"
                      style={{
                        color: !unidadDetalle.tieneCalificaciones
                          ? 'var(--text-muted)'
                          : unidadDetalle.aprobado
                            ? 'var(--status-ok-text)'
                            : 'var(--status-risk-text)',
                      }}
                    >
                      {unidadDetalle.tieneCalificaciones
                        ? `${unidadDetalle.nota.toFixed(1)} pts`
                        : '—'}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
