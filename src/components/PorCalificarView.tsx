import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { ActividadBase, Curso, ElementoPorCalificar, TabCurso } from '../../lib/types';
import { formatearFechaCorta } from '../utils/format';

interface PorCalificarViewProps {
  cursos: Curso[];
  elementos: ElementoPorCalificar[];
  onCalificar: (
    actividad: ActividadBase,
    estudianteId: string,
    puntos: number,
    retroalimentacion?: string
  ) => void;
  onAbrirCurso: (codigoCurso: string, tab?: TabCurso) => void;
}

export function PorCalificarView({
  cursos,
  elementos,
  onCalificar,
  onAbrirCurso,
}: PorCalificarViewProps) {
  const [cursoFiltro, setCursoFiltro] = useState<string>('TODOS');
  const [punteos, setPunteos] = useState<Record<string, string>>({});
  const [comentarios, setComentarios] = useState<Record<string, string>>({});
  const [errores, setErrores] = useState<Record<string, string>>({});

  const filtrados =
    cursoFiltro === 'TODOS'
      ? elementos
      : elementos.filter((el) => el.curso.id === cursoFiltro);

  const handleGuardar = (el: ElementoPorCalificar) => {
    const key = `${el.actividad.id}::${el.estudiante.id}`;
    const raw = (punteos[key] ?? '').trim();
    const num = Number(raw);
    if (!raw || !Number.isFinite(num) || num < 0 || num > el.actividad.puntajeMaximo) {
      setErrores((prev) => ({
        ...prev,
        [key]: `Ingresa un punteo entre 0 y ${el.actividad.puntajeMaximo}.`,
      }));
      return;
    }

    onCalificar(el.actividad, el.estudiante.id, num, comentarios[key]?.trim() || undefined);

    setPunteos((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setComentarios((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setErrores((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b aw-divider">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Por calificar
          </h1>
          <p className="tabular-nums mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {elementos.length}{' '}
            {elementos.length === 1
              ? 'entrega pendiente de calificación'
              : 'entregas pendientes de calificación'}{' '}
            en todos tus cursos
          </p>
        </div>

        <div>
          <label htmlFor="filtro-curso-calificar" className="sr-only">
            Filtrar por curso
          </label>
          <select
            id="filtro-curso-calificar"
            value={cursoFiltro}
            onChange={(e) => setCursoFiltro(e.target.value)}
            className="aw-input px-3 py-1.5 text-xs"
          >
            <option value="TODOS">Todos los cursos ({elementos.length})</option>
            {cursos.map((c) => {
              const count = elementos.filter((e) => e.curso.id === c.id).length;
              return (
                <option key={c.id} value={c.id}>
                  {c.codigo} · {c.nombre} ({count})
                </option>
              );
            })}
          </select>
        </div>
      </header>

      {filtrados.length === 0 ? (
        <p className="py-10 text-sm" style={{ color: 'var(--text-muted)' }}>
          No hay entregas pendientes de calificar con el filtro actual.
        </p>
      ) : (
        <ul className="divide-y aw-divider">
          {filtrados.map((el) => {
            const key = `${el.actividad.id}::${el.estudiante.id}`;
            return (
              <li key={key} className="py-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <button
                        type="button"
                        onClick={() => onAbrirCurso(el.curso.codigo, 'tareas')}
                        className="text-xs font-semibold hover:underline"
                        style={{ color: 'var(--brand-primary-text)' }}
                      >
                        {el.curso.codigo}
                      </button>
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {el.actividad.titulo}
                      </span>
                      <span className="tabular-nums text-xs" style={{ color: 'var(--text-muted)' }}>
                        · Unidad {el.actividad.unidad} · Máx. {el.actividad.puntajeMaximo} pts
                      </span>
                    </div>

                    <div className="tabular-nums text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Estudiante:{' '}
                      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {el.estudiante.nombreCompleto}
                      </span>{' '}
                      ({el.estudiante.carnet})
                      {el.entrega.fechaEntregado && (
                        <> · Entregado el {formatearFechaCorta(el.entrega.fechaEntregado)}</>
                      )}
                    </div>

                    {(el.entrega.enlaceEntrega || el.entrega.textoEntrega) && (
                      <div
                        className="mt-2 pl-3 py-1 space-y-1 text-xs"
                        style={{
                          borderLeft: '2px solid var(--border-strong)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {el.entrega.textoEntrega && <p>{el.entrega.textoEntrega}</p>}
                        {el.entrega.enlaceEntrega && (
                          <a
                            href={el.entrega.enlaceEntrega}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium hover:underline"
                            style={{ color: 'var(--brand-primary-text)' }}
                          >
                            <span>{el.entrega.enlaceEntrega}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.5} />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Controles rápidos de calificación */}
                  <div className="flex flex-wrap items-end gap-2 shrink-0">
                    <div>
                      <label
                        htmlFor={`nota-${key}`}
                        className="block text-[11px] mb-0.5"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Punteo (/{el.actividad.puntajeMaximo})
                      </label>
                      <input
                        id={`nota-${key}`}
                        type="number"
                        min={0}
                        max={el.actividad.puntajeMaximo}
                        step="0.5"
                        value={punteos[key] ?? ''}
                        onChange={(e) =>
                          setPunteos((prev) => ({ ...prev, [key]: e.target.value }))
                        }
                        placeholder="0"
                        className="aw-input tabular-nums w-20 px-2.5 py-1.5 text-right text-xs"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`com-${key}`}
                        className="block text-[11px] mb-0.5"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Comentario (opcional)
                      </label>
                      <input
                        id={`com-${key}`}
                        type="text"
                        value={comentarios[key] ?? ''}
                        onChange={(e) =>
                          setComentarios((prev) => ({ ...prev, [key]: e.target.value }))
                        }
                        placeholder="Observación breve"
                        className="aw-input w-44 sm:w-52 px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleGuardar(el)}
                      className="aw-btn-primary px-3 py-1.5 text-xs whitespace-nowrap"
                    >
                      Guardar nota
                    </button>
                  </div>
                </div>

                {errores[key] && (
                  <p className="text-xs font-medium" style={{ color: 'var(--status-risk-text)' }}>
                    {errores[key]}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
