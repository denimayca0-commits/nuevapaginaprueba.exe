import { useState, type FormEvent } from 'react';
import type { Actividad, Curso, EstadoActividad, TabCurso } from '../../lib/types';
import { ETIQUETA_CATEGORIA, ETIQUETA_ESTADO, formatearFechaCorta } from '../utils/format';

interface TareasViewProps {
  cursos: Curso[];
  actividades: Actividad[];
  onEntregarActividad: (
    actividadId: string,
    datos: { enlaceEntrega?: string; textoEntrega?: string }
  ) => void;
  onAbrirCurso: (codigoCurso: string, tab?: TabCurso) => void;
}

export function TareasView({
  cursos,
  actividades,
  onEntregarActividad,
  onAbrirCurso,
}: TareasViewProps) {
  const [cursoFiltro, setCursoFiltro] = useState<string>('TODOS');
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoActividad | 'TODAS'>('TODAS');

  const [abiertaId, setAbiertaId] = useState<string | null>(null);
  const [enlace, setEnlace] = useState('');
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');

  const mapaCursos = new Map(cursos.map((c) => [c.id, c]));

  const pendientes = actividades.filter((a) => a.estado === 'pendiente').length;
  const entregadas = actividades.filter((a) => a.estado === 'entregada').length;
  const calificadas = actividades.filter((a) => a.estado === 'calificada').length;

  const filtradas = actividades
    .filter((a) => cursoFiltro === 'TODOS' || a.cursoId === cursoFiltro)
    .filter((a) => estadoFiltro === 'TODAS' || a.estado === estadoFiltro)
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

  const toggleForm = (act: Actividad) => {
    if (abiertaId === act.id) {
      setAbiertaId(null);
      return;
    }
    setAbiertaId(act.id);
    setEnlace(act.enlaceEntrega ?? '');
    setTexto(act.textoEntrega ?? '');
    setError('');
  };

  const handleSubmit = (e: FormEvent, actividadId: string) => {
    e.preventDefault();
    if (!enlace.trim() && !texto.trim()) {
      setError('Agrega un enlace o escribe una respuesta para enviar la entrega.');
      return;
    }
    onEntregarActividad(actividadId, {
      enlaceEntrega: enlace.trim() || undefined,
      textoEntrega: texto.trim() || undefined,
    });
    setAbiertaId(null);
    setError('');
  };

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b aw-divider space-y-3">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Tareas
          </h1>
          <p className="tabular-nums mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {pendientes} pendientes · {entregadas} entregadas · {calificadas} calificadas
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'TODAS', label: `Todas (${actividades.length})` },
                { id: 'pendiente', label: `Pendientes (${pendientes})` },
                { id: 'entregada', label: `Entregadas (${entregadas})` },
                { id: 'calificada', label: `Calificadas (${calificadas})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setEstadoFiltro(opt.id)}
                className="rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor:
                    estadoFiltro === opt.id ? 'var(--brand-primary)' : 'transparent',
                  color: estadoFiltro === opt.id ? '#FFFFFF' : 'var(--text-secondary)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="filtro-curso-tareas" className="sr-only">
              Filtrar por curso
            </label>
            <select
              id="filtro-curso-tareas"
              value={cursoFiltro}
              onChange={(e) => setCursoFiltro(e.target.value)}
              className="aw-input px-3 py-1.5 text-xs"
            >
              <option value="TODOS">Todos los cursos</option>
              {cursos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.codigo} · {c.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {filtradas.length === 0 ? (
        <p className="py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
          No hay tareas que coincidan con el filtro seleccionado.
        </p>
      ) : (
        <ul className="divide-y aw-divider">
          {filtradas.map((act) => {
            const curso = mapaCursos.get(act.cursoId);
            const abierta = abiertaId === act.id;
            return (
              <li key={act.id} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      {curso && (
                        <button
                          type="button"
                          onClick={() => onAbrirCurso(curso.codigo, 'tareas')}
                          className="text-xs font-semibold hover:underline"
                          style={{ color: 'var(--brand-primary-text)' }}
                        >
                          {curso.codigo}
                        </button>
                      )}
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {act.titulo}
                      </span>
                    </div>
                    <p className="tabular-nums mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {curso?.nombre} · Unidad {act.unidad} · {ETIQUETA_CATEGORIA[act.categoria]} ·
                      Fecha límite {formatearFechaCorta(act.fechaEntrega)} · {act.puntajeMaximo} pts
                    </p>
                    {act.retroalimentacion && (
                      <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        Comentario docente: {act.retroalimentacion}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="tabular-nums text-right text-xs">
                      {act.estado === 'calificada' && act.puntosObtenidos !== null ? (
                        <span className="font-semibold" style={{ color: 'var(--status-ok-text)' }}>
                          {act.puntosObtenidos}/{act.puntajeMaximo} pts
                        </span>
                      ) : (
                        <span
                          className="font-medium"
                          style={{
                            color:
                              act.estado === 'entregada'
                                ? 'var(--status-info-text)'
                                : 'var(--status-warn-text)',
                          }}
                        >
                          {ETIQUETA_ESTADO[act.estado]}
                        </span>
                      )}
                    </div>

                    {act.estado !== 'calificada' && (
                      <button
                        type="button"
                        onClick={() => toggleForm(act)}
                        className={
                          act.estado === 'pendiente'
                            ? 'aw-btn-primary px-2.5 py-1 text-xs'
                            : 'aw-btn-ghost px-2.5 py-1 text-xs'
                        }
                      >
                        {act.estado === 'pendiente' ? 'Entregar' : 'Editar entrega'}
                      </button>
                    )}
                  </div>
                </div>

                {abierta && (
                  <form
                    onSubmit={(e) => handleSubmit(e, act.id)}
                    className="mt-3 p-3.5 rounded-[5px] border aw-divider space-y-2.5"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <div>
                      <label
                        htmlFor={`t-enlace-${act.id}`}
                        className="block text-xs font-medium mb-1"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Enlace del trabajo
                      </label>
                      <input
                        id={`t-enlace-${act.id}`}
                        type="url"
                        value={enlace}
                        onChange={(e) => setEnlace(e.target.value)}
                        placeholder="https://..."
                        className="aw-input w-full px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`t-texto-${act.id}`}
                        className="block text-xs font-medium mb-1"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Respuesta o comentario
                      </label>
                      <textarea
                        id={`t-texto-${act.id}`}
                        rows={2}
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        placeholder="Escribe tu respuesta o comentario de entrega..."
                        className="aw-input w-full px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    {error && (
                      <p className="text-xs font-medium" style={{ color: 'var(--status-risk-text)' }}>
                        {error}
                      </p>
                    )}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setAbiertaId(null)}
                        className="aw-btn-ghost px-2.5 py-1 text-xs"
                      >
                        Cancelar
                      </button>
                      <button type="submit" className="aw-btn-primary px-3 py-1 text-xs">
                        Enviar entrega
                      </button>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
