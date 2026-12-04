import { useState } from 'react';
import { Check, CheckCircle2, Clock, Send } from 'lucide-react';
import { NOMBRES_UNIDAD } from '../../lib/notas';
import type { Actividad, CategoriaActividad, Curso, EstadoActividad } from '../../lib/types';

interface TareasViewProps {
  cursos: readonly Curso[];
  actividades: readonly Actividad[];
  cursoFiltroInicial: string;
  onEntregarActividad: (actividadId: string) => void;
}

const ETIQUETA_CATEGORIA: Record<CategoriaActividad, string> = {
  tarea: 'Tarea',
  laboratorio: 'Laboratorio',
  proyecto: 'Proyecto',
  examen: 'Examen',
};

function formatearFecha(fechaIso: string): string {
  const [y, m, d] = fechaIso.split('-');
  if (!y || !m || !d) return fechaIso;
  return `${d}/${m}/${y}`;
}

export function TareasView({
  cursos,
  actividades,
  cursoFiltroInicial,
  onEntregarActividad,
}: TareasViewProps) {
  const [cursoFiltro, setCursoFiltro] = useState<string>(cursoFiltroInicial || 'TODOS');
  const [estadoFiltro, setEstadoFiltro] = useState<'todas' | EstadoActividad>('todas');

  const mapaCursos = new Map(cursos.map((c) => [c.id, c]));

  const listaFiltrada = actividades
    .filter((act) => cursoFiltro === 'TODOS' || act.cursoId === cursoFiltro)
    .filter((act) => estadoFiltro === 'todas' || act.estado === estadoFiltro)
    .slice()
    .sort((a, b) => {
      const ordenEstado: Record<EstadoActividad, number> = {
        pendiente: 0,
        entregada: 1,
        calificada: 2,
      };
      if (ordenEstado[a.estado] !== ordenEstado[b.estado]) {
        return ordenEstado[a.estado] - ordenEstado[b.estado];
      }
      return a.fechaEntrega.localeCompare(b.fechaEntrega);
    });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Actividades y tareas
        </h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Consulta tus entregas por curso, fecha límite y estado. Cada actividad calificada alimenta automáticamente tus notas.
        </p>
      </div>

      {/* Filtros por curso y por estado */}
      <div className="aw-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <label
            htmlFor="filtro-curso-tareas"
            className="text-xs font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            Filtrar por curso:
          </label>
          <select
            id="filtro-curso-tareas"
            value={cursoFiltro}
            onChange={(e) => setCursoFiltro(e.target.value)}
            className="aw-input px-3 py-2 text-sm"
          >
            <option value="TODOS">Todos los cursos ({cursos.length})</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.codigo} · {c.nombre}
              </option>
            ))}
          </select>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 rounded-lg p-1"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
          role="tablist"
          aria-label="Filtrar por estado"
        >
          {(
            [
              { id: 'todas', label: 'Todas' },
              { id: 'pendiente', label: 'Pendiente' },
              { id: 'entregada', label: 'Entregada' },
              { id: 'calificada', label: 'Calificada' },
            ] as const
          ).map((tab) => {
            const activo = estadoFiltro === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activo}
                onClick={() => setEstadoFiltro(tab.id)}
                className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: activo ? 'var(--brand-primary)' : 'transparent',
                  color: activo ? '#FFFFFF' : 'var(--text-secondary)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de actividades */}
      <section className="aw-card overflow-hidden">
        {listaFiltrada.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            No hay actividades que coincidan con el filtro seleccionado.
          </div>
        ) : (
          <div>
            {listaFiltrada.map((act, idx) => {
              const curso = mapaCursos.get(act.cursoId);
              return (
                <article
                  key={act.id}
                  className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center"
                  style={
                    idx > 0 ? { borderTop: '1px solid var(--border-subtle)' } : undefined
                  }
                >
                  <div className="min-w-0 flex-1">
                    <div
                      className="flex flex-wrap items-center gap-2 text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span
                        className="tabular-nums font-semibold"
                        style={{ color: 'var(--accent-gold-text)' }}
                      >
                        {curso?.codigo}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                        {curso?.nombre}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{NOMBRES_UNIDAD[act.unidad]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ETIQUETA_CATEGORIA[act.categoria]}</span>
                    </div>

                    <h3
                      className="mt-1 text-base font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {act.titulo}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {act.descripcion}
                    </p>
                    {act.retroalimentacion && (
                      <p className="mt-1.5 text-xs" style={{ color: 'var(--brand-primary-text)' }}>
                        Comentario docente: {act.retroalimentacion}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 md:justify-end">
                    <div className="text-left md:text-right">
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Fecha límite:{' '}
                        <span
                          className="tabular-nums font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {formatearFecha(act.fechaEntrega)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 md:justify-end">
                        {act.estado === 'calificada' && (
                          <span
                            className="inline-flex items-center gap-1 text-xs font-semibold"
                            style={{ color: 'var(--status-ok-text)' }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Calificada ·{' '}
                            <span className="tabular-nums">
                              {act.puntosObtenidos}/{act.puntajeMaximo} pts
                            </span>
                          </span>
                        )}
                        {act.estado === 'entregada' && (
                          <span
                            className="inline-flex items-center gap-1 text-xs font-semibold"
                            style={{ color: 'var(--status-info-text)' }}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Entregada · Valor {act.puntajeMaximo} pts
                          </span>
                        )}
                        {act.estado === 'pendiente' && (
                          <span
                            className="inline-flex items-center gap-1 text-xs font-semibold"
                            style={{ color: 'var(--status-warn-text)' }}
                          >
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Pendiente · Valor {act.puntajeMaximo} pts
                          </span>
                        )}
                      </div>
                    </div>

                    {act.estado === 'pendiente' && (
                      <button
                        type="button"
                        onClick={() => onEntregarActividad(act.id)}
                        className="aw-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs whitespace-nowrap"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Marcar entregada
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
