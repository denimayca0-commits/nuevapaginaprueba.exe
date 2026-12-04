import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { NOTA_MINIMA_APROBACION, obtenerTareasProximas } from '../../lib/notas';
import type {
  Actividad,
  Anuncio,
  Curso,
  EstudiantePerfil,
  ResumenGeneralEstudiante,
  SeccionNav,
} from '../../lib/types';

interface InicioViewProps {
  estudiante: EstudiantePerfil;
  cursos: readonly Curso[];
  actividades: readonly Actividad[];
  anuncios: readonly Anuncio[];
  resumen: ResumenGeneralEstudiante;
  onNavegar: (seccion: SeccionNav, cursoId?: string) => void;
}

function formatearFechaCorta(fechaIso: string): string {
  const [y, m, d] = fechaIso.split('-');
  if (!y || !m || !d) return fechaIso;
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const idx = Math.max(0, Math.min(11, Number(m) - 1));
  return `${Number(d)} ${meses[idx]}`;
}

export function InicioView({
  estudiante,
  cursos,
  actividades,
  anuncios,
  resumen,
  onNavegar,
}: InicioViewProps) {
  const mapaCursos = new Map(cursos.map((c) => [c.id, c]));
  const tareasProximas = obtenerTareasProximas(actividades, 5);
  const cursosEnRiesgo = resumen.resumenPorCurso.filter((r) => !r.aprobado);

  return (
    <div className="space-y-6">
      {/* Saludo al estudiante */}
      <section className="aw-card p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--accent-gold-text)' }}>
              {estudiante.colegio} · {estudiante.grado} {estudiante.seccion}
            </p>
            <h2
              className="font-editorial mt-1 text-2xl font-bold sm:text-3xl"
              style={{ color: 'var(--text-primary)' }}
            >
              Bienvenida, {estudiante.primerNombre}
            </h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {estudiante.versiculoCiclo}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavegar('tareas')}
              className="aw-btn-ghost px-4 py-2 text-xs font-semibold whitespace-nowrap"
            >
              Revisar tareas ({resumen.tareasPendientes})
            </button>
            <button
              type="button"
              onClick={() => onNavegar('notas')}
              className="aw-btn-gold inline-flex items-center gap-1.5 px-4 py-2 text-xs whitespace-nowrap"
            >
              Ver cuadro de notas
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Indicadores automáticos globales */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="aw-card p-4 sm:p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Promedio general
          </p>
          <p
            className="tabular-nums mt-1.5 text-2xl font-bold sm:text-3xl"
            style={{
              color:
                resumen.promedioGeneral >= NOTA_MINIMA_APROBACION
                  ? 'var(--brand-primary-text)'
                  : 'var(--status-risk-text)',
            }}
          >
            {resumen.promedioGeneral.toFixed(1)}
            <span className="ml-1 text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
              / 100
            </span>
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Calculado desde tus actividades
          </p>
        </div>

        <div className="aw-card p-4 sm:p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Cursos aprobados
          </p>
          <p
            className="tabular-nums mt-1.5 text-2xl font-bold sm:text-3xl"
            style={{ color: 'var(--status-ok-text)' }}
          >
            {resumen.cursosAprobados}
            <span className="ml-1 text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
              de {resumen.cursosTotales}
            </span>
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Mínimo {NOTA_MINIMA_APROBACION} puntos por curso
          </p>
        </div>

        <div className="aw-card p-4 sm:p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Cursos en riesgo
          </p>
          <p
            className="tabular-nums mt-1.5 text-2xl font-bold sm:text-3xl"
            style={{
              color:
                resumen.cursosEnRiesgo > 0
                  ? 'var(--status-risk-text)'
                  : 'var(--status-ok-text)',
            }}
          >
            {resumen.cursosEnRiesgo}
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {resumen.cursosEnRiesgo > 0
              ? 'Requieren atención académica'
              : 'Todos los cursos al día'}
          </p>
        </div>

        <div className="aw-card p-4 sm:p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Tareas pendientes
          </p>
          <p
            className="tabular-nums mt-1.5 text-2xl font-bold sm:text-3xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {resumen.tareasPendientes}
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {resumen.tareasEntregadas} entregada(s) · {resumen.tareasCalificadas} calificada(s)
          </p>
        </div>
      </section>

      {/* Aviso de cursos en riesgo */}
      {cursosEnRiesgo.length > 0 && (
        <section
          className="rounded-xl p-4"
          style={{
            backgroundColor: 'var(--status-risk-bg)',
            border: '1px solid var(--status-risk-border)',
            color: 'var(--status-risk-text)',
          }}
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="text-sm">
                <p className="font-semibold">
                  Atención: {cursosEnRiesgo.length} curso(s) por debajo de {NOTA_MINIMA_APROBACION} puntos
                </p>
                <p className="mt-0.5 text-xs">
                  {cursosEnRiesgo
                    .map(
                      (c) =>
                        `${c.curso.nombre} (${c.promedioFinal.toFixed(1)} pts · faltan ${c.puntosFaltantesParaAprobar.toFixed(1)} pts para aprobar)`
                    )
                    .join(' · ')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavegar('notas', cursosEnRiesgo[0].curso.id)}
              className="aw-btn-ghost shrink-0 px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
            >
              Revisar actividades
            </button>
          </div>
        </section>
      )}

      {/* Resumen de cursos + Tareas próximas y últimos anuncios */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Resumen de cursos */}
        <section className="aw-card overflow-hidden lg:col-span-7">
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Resumen de mis cursos
            </h3>
            <button
              type="button"
              onClick={() => onNavegar('cursos')}
              className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap"
              style={{ color: 'var(--brand-primary-text)' }}
            >
              Ver todos los cursos
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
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
                  <th className="hidden px-3 py-3 text-right sm:table-cell">Progreso</th>
                  <th className="px-3 py-3 text-right">Promedio</th>
                  <th className="px-4 py-3 text-right">Estado</th>
                </tr>
              </thead>
              <tbody>
                {resumen.resumenPorCurso.map((item) => (
                  <tr
                    key={item.curso.id}
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onNavegar('notas', item.curso.id)}
                        className="text-left hover:underline"
                      >
                        <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {item.curso.nombre}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {item.curso.catedratico}
                        </div>
                      </button>
                    </td>
                    <td
                      className="tabular-nums hidden px-3 py-3 text-right text-xs sm:table-cell"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {item.progresoPorcentaje}%
                    </td>
                    <td
                      className="tabular-nums px-3 py-3 text-right font-bold"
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
                            className="tabular-nums text-[11px]"
                            style={{ color: 'var(--status-warn-text)' }}
                          >
                            Faltan {item.puntosFaltantesParaAprobar.toFixed(1)} pts
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Columna derecha: Tareas próximas y Últimos anuncios */}
        <div className="space-y-6 lg:col-span-5">
          {/* Tareas próximas */}
          <section className="aw-card overflow-hidden">
            <div
              className="flex items-center justify-between gap-3 px-5 py-4"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Tareas próximas
              </h3>
              <button
                type="button"
                onClick={() => onNavegar('tareas')}
                className="text-xs font-semibold whitespace-nowrap"
                style={{ color: 'var(--brand-primary-text)' }}
              >
                Ver todas
              </button>
            </div>
            <div>
              {tareasProximas.length === 0 ? (
                <p className="px-5 py-6 text-sm" style={{ color: 'var(--text-muted)' }}>
                  No tienes tareas pendientes en este momento.
                </p>
              ) : (
                tareasProximas.map((tarea, idx) => {
                  const curso = mapaCursos.get(tarea.cursoId);
                  return (
                    <div
                      key={tarea.id}
                      className="px-5 py-3.5"
                      style={
                        idx > 0
                          ? { borderTop: '1px solid var(--border-subtle)' }
                          : undefined
                      }
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p
                            className="truncate text-sm font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {tarea.titulo}
                          </p>
                          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                            {curso?.nombre} · Unidad {tarea.unidad} · {tarea.puntajeMaximo} pts
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <div
                            className="tabular-nums text-xs font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {formatearFechaCorta(tarea.fechaEntrega)}
                          </div>
                          <div
                            className="text-[11px] font-medium"
                            style={{
                              color:
                                tarea.estado === 'pendiente'
                                  ? 'var(--status-warn-text)'
                                  : 'var(--status-info-text)',
                            }}
                          >
                            {tarea.estado === 'pendiente' ? 'Pendiente' : 'Entregada'}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Últimos anuncios */}
          <section className="aw-card overflow-hidden">
            <div
              className="flex items-center justify-between gap-3 px-5 py-4"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Últimos anuncios
              </h3>
              <button
                type="button"
                onClick={() => onNavegar('anuncios')}
                className="text-xs font-semibold whitespace-nowrap"
                style={{ color: 'var(--brand-primary-text)' }}
              >
                Ver anuncios
              </button>
            </div>
            <div>
              {anuncios.slice(0, 3).map((anu, idx) => {
                const curso = anu.cursoId ? mapaCursos.get(anu.cursoId) : null;
                return (
                  <article
                    key={anu.id}
                    className="px-5 py-3.5"
                    style={
                      idx > 0
                        ? { borderTop: '1px solid var(--border-subtle)' }
                        : undefined
                    }
                  >
                    <div
                      className="flex items-center justify-between gap-2 text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span className="truncate font-medium" style={{ color: 'var(--accent-gold-text)' }}>
                        {curso ? curso.nombre : 'Colegio'}
                      </span>
                      <span className="tabular-nums shrink-0">{formatearFechaCorta(anu.fecha)}</span>
                    </div>
                    <h4
                      className="mt-1 text-sm font-semibold leading-snug"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {anu.titulo}
                    </h4>
                    <p
                      className="mt-1 line-clamp-2 text-xs leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {anu.contenido}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
