import { AlertTriangle, CheckCircle2, MapPin, User } from 'lucide-react';
import type { ResumenCurso, SeccionNav } from '../../lib/types';

interface CursosViewProps {
  resumenPorCurso: readonly ResumenCurso[];
  onAbrirSeccionCurso: (seccion: SeccionNav, cursoId: string) => void;
}

export function CursosView({ resumenPorCurso, onAbrirSeccionCurso }: CursosViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Mis cursos inscritos
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Progreso y promedios calculados automáticamente a partir de tus actividades por unidad.
          </p>
        </div>
        <p className="tabular-nums text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {resumenPorCurso.length} asignaturas activas
        </p>
      </div>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {resumenPorCurso.map((item) => {
          const { curso } = item;
          return (
            <article key={curso.id} className="aw-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className="tabular-nums font-semibold"
                    style={{ color: 'var(--accent-gold-text)' }}
                  >
                    {curso.codigo}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 font-semibold"
                    style={{
                      color: item.aprobado
                        ? 'var(--status-ok-text)'
                        : 'var(--status-risk-text)',
                    }}
                  >
                    {item.aprobado ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Aprobado
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        En riesgo
                      </>
                    )}
                  </span>
                </div>

                <h3
                  className="font-editorial mt-2 text-lg font-bold leading-snug"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {curso.nombre}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {curso.descripcion}
                </p>

                <dl className="mt-4 space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
                    <span className="truncate">{curso.catedratico}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
                    <span className="truncate">
                      {curso.gradoSeccion} · {curso.salon}
                    </span>
                  </div>
                </dl>

                {/* Barra de progreso */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: 'var(--text-muted)' }}>
                      Progreso ({item.actividadesCompletadas}/{item.actividadesTotales} actividades)
                    </span>
                    <span
                      className="tabular-nums font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.progresoPorcentaje}%
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${item.progresoPorcentaje}%`,
                        backgroundColor: item.aprobado
                          ? 'var(--brand-primary)'
                          : 'var(--accent-gold)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Pie con promedio automático y accesos */}
              <div
                className="mt-5 flex items-center justify-between gap-3 pt-4"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                <div>
                  <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Promedio ({item.unidadesCalificadas.length} u.)
                  </span>
                  <span
                    className="tabular-nums text-lg font-bold"
                    style={{
                      color: item.aprobado
                        ? 'var(--brand-primary-text)'
                        : 'var(--status-risk-text)',
                    }}
                  >
                    {item.promedioFinal.toFixed(1)} pts
                  </span>
                  {!item.aprobado && (
                    <span
                      className="tabular-nums block text-[11px] font-medium"
                      style={{ color: 'var(--status-warn-text)' }}
                    >
                      Faltan {item.puntosFaltantesParaAprobar.toFixed(1)} pts para aprobar
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAbrirSeccionCurso('tareas', curso.id)}
                    className="aw-btn-ghost px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                  >
                    Tareas
                  </button>
                  <button
                    type="button"
                    onClick={() => onAbrirSeccionCurso('notas', curso.id)}
                    className="aw-btn-primary px-3 py-1.5 text-xs whitespace-nowrap"
                  >
                    Notas
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
