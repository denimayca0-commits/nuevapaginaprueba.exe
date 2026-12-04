import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { COLEGIO } from '../../lib/colegio';
import type { Anuncio, Curso, RolUsuario, TabCurso } from '../../lib/types';
import { formatearFecha } from '../utils/format';

interface AnunciosViewProps {
  rol: RolUsuario;
  cursos: Curso[];
  anuncios: Anuncio[];
  onPublicarAnuncio: (datos: {
    cursoId: string | null;
    titulo: string;
    contenido: string;
  }) => void;
  onAbrirCurso: (codigoCurso: string, tab?: TabCurso) => void;
}

export function AnunciosView({
  rol,
  cursos,
  anuncios,
  onPublicarAnuncio,
  onAbrirCurso,
}: AnunciosViewProps) {
  const [filtro, setFiltro] = useState<string>('TODOS');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cursoDestino, setCursoDestino] = useState<string>('COLEGIO');
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [error, setError] = useState('');

  const mapaCursos = new Map(cursos.map((c) => [c.id, c]));

  const ordenados = anuncios
    .slice()
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .filter((a) => {
      if (filtro === 'TODOS') return true;
      if (filtro === 'COLEGIO') return a.cursoId === null;
      return a.cursoId === filtro;
    });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !contenido.trim()) {
      setError('Ingresa el título y el contenido del anuncio.');
      return;
    }
    onPublicarAnuncio({
      cursoId: cursoDestino === 'COLEGIO' ? null : cursoDestino,
      titulo: titulo.trim(),
      contenido: contenido.trim(),
    });
    setTitulo('');
    setContenido('');
    setError('');
    setMostrarForm(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b aw-divider">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Anuncios
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Avisos de la institución y de cada curso
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="filtro-anuncios" className="sr-only">
            Filtrar anuncios
          </label>
          <select
            id="filtro-anuncios"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="aw-input px-3 py-1.5 text-xs"
          >
            <option value="TODOS">Todos ({anuncios.length})</option>
            <option value="COLEGIO">Generales del colegio</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.codigo} · {c.nombre}
              </option>
            ))}
          </select>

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
      </header>

      {rol === 'profesor' && mostrarForm && (
        <form onSubmit={handleSubmit} className="aw-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Publicar nuevo anuncio
            </h2>
            <button
              type="button"
              onClick={() => setMostrarForm(false)}
              aria-label="Cerrar formulario"
              className="p-1"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label htmlFor="anu-dest" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Destino
              </label>
              <select
                id="anu-dest"
                value={cursoDestino}
                onChange={(e) => setCursoDestino(e.target.value)}
                className="aw-input w-full px-2.5 py-1.5 text-xs"
              >
                <option value="COLEGIO">General del colegio</option>
                {cursos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.codigo} · {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-8">
              <label htmlFor="anu-titulo" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Título
              </label>
              <input
                id="anu-titulo"
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Asunto del anuncio"
                className="aw-input w-full px-2.5 py-1.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="anu-contenido" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
              Mensaje
            </label>
            <textarea
              id="anu-contenido"
              rows={3}
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              placeholder="Redacta el aviso para los estudiantes..."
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

      {ordenados.length === 0 ? (
        <p className="py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
          No hay anuncios en esta categoría.
        </p>
      ) : (
        <ul className="divide-y aw-divider">
          {ordenados.map((anu) => {
            const curso = anu.cursoId ? mapaCursos.get(anu.cursoId) : null;
            return (
              <li key={anu.id} className="py-4 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <div>
                    {curso ? (
                      <button
                        type="button"
                        onClick={() => onAbrirCurso(curso.codigo, 'anuncios')}
                        className="font-medium hover:underline"
                        style={{ color: 'var(--brand-primary-text)' }}
                      >
                        {curso.codigo} · {curso.nombre}
                      </button>
                    ) : (
                      <span className="font-medium" style={{ color: 'var(--accent-gold-text)' }}>
                        {COLEGIO.nombre}
                      </span>
                    )}
                  </div>
                  <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {formatearFecha(anu.fecha)}
                  </span>
                </div>

                <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {anu.titulo}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {anu.contenido}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {anu.autor} · {anu.cargo}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
