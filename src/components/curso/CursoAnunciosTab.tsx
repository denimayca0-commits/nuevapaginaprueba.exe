import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import type { Anuncio, Curso, RolUsuario } from '../../../lib/types';
import { formatearFecha } from '../../utils/format';

interface CursoAnunciosTabProps {
  curso: Curso;
  rol: RolUsuario;
  anuncios: Anuncio[];
  onPublicarAnuncio: (datos: { titulo: string; contenido: string }) => void;
}

export function CursoAnunciosTab({
  curso,
  rol,
  anuncios,
  onPublicarAnuncio,
}: CursoAnunciosTabProps) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [error, setError] = useState('');

  const anunciosCurso = anuncios
    .filter((a) => a.cursoId === curso.id)
    .slice()
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !contenido.trim()) {
      setError('Completa el título y el mensaje del anuncio.');
      return;
    }
    onPublicarAnuncio({ titulo: titulo.trim(), contenido: contenido.trim() });
    setTitulo('');
    setContenido('');
    setError('');
    setMostrarForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {anunciosCurso.length} {anunciosCurso.length === 1 ? 'anuncio publicado' : 'anuncios publicados'}
        </p>

        {rol === 'profesor' && (
          <button
            type="button"
            onClick={() => setMostrarForm((v) => !v)}
            className="aw-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            Publicar anuncio
          </button>
        )}
      </div>

      {rol === 'profesor' && mostrarForm && (
        <form onSubmit={handleSubmit} className="aw-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Nuevo anuncio en {curso.codigo}
            </h3>
            <button
              type="button"
              onClick={() => setMostrarForm(false)}
              aria-label="Cerrar formulario de anuncio"
              className="p-1"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          <div>
            <label htmlFor="anu-curso-titulo" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
              Título
            </label>
            <input
              id="anu-curso-titulo"
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Asunto del aviso para el curso"
              className="aw-input w-full px-2.5 py-1.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="anu-curso-contenido" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
              Mensaje
            </label>
            <textarea
              id="anu-curso-contenido"
              rows={3}
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              placeholder="Escribe las indicaciones o información para los estudiantes..."
              className="aw-input w-full px-2.5 py-1.5 text-sm"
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
              onClick={() => setMostrarForm(false)}
              className="aw-btn-ghost px-3 py-1.5 text-xs"
            >
              Cancelar
            </button>
            <button type="submit" className="aw-btn-primary px-3.5 py-1.5 text-xs">
              Publicar
            </button>
          </div>
        </form>
      )}

      {anunciosCurso.length === 0 ? (
        <p className="py-8 text-sm border-t aw-divider" style={{ color: 'var(--text-muted)' }}>
          No hay anuncios publicados en este curso.
        </p>
      ) : (
        <ul className="divide-y aw-divider border-t aw-divider">
          {anunciosCurso.map((anu) => (
            <li key={anu.id} className="py-4 space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {anu.titulo}
                </h3>
                <span className="tabular-nums text-xs" style={{ color: 'var(--text-muted)' }}>
                  {formatearFecha(anu.fecha)}
                </span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {anu.contenido}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {anu.autor} · {anu.cargo}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
