import { useState } from 'react';
import { Megaphone } from 'lucide-react';
import type { Anuncio, Curso } from '../../lib/types';

interface AnunciosViewProps {
  cursos: readonly Curso[];
  anuncios: readonly Anuncio[];
}

function formatearFechaLarga(fechaIso: string): string {
  const [y, m, d] = fechaIso.split('-');
  if (!y || !m || !d) return fechaIso;
  const meses = [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ];
  const idx = Math.max(0, Math.min(11, Number(m) - 1));
  return `${Number(d)} de ${meses[idx]} de ${y}`;
}

export function AnunciosView({ cursos, anuncios }: AnunciosViewProps) {
  const [origenFiltro, setOrigenFiltro] = useState<string>('TODOS');
  const mapaCursos = new Map(cursos.map((c) => [c.id, c]));

  const anunciosFiltrados = anuncios.filter((a) => {
    if (origenFiltro === 'TODOS') return true;
    if (origenFiltro === 'COLEGIO') return a.cursoId === null;
    return a.cursoId === origenFiltro;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Anuncios y avisos
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Comunicados oficiales del colegio y avisos recientes publicados por cada catedrático.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <label
            htmlFor="filtro-anuncios"
            className="text-xs font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            Mostrar:
          </label>
          <select
            id="filtro-anuncios"
            value={origenFiltro}
            onChange={(e) => setOrigenFiltro(e.target.value)}
            className="aw-input px-3 py-2 text-sm"
          >
            <option value="TODOS">Todos los anuncios ({anuncios.length})</option>
            <option value="COLEGIO">Dirección y Colegio</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="space-y-4">
        {anunciosFiltrados.length === 0 ? (
          <div className="aw-card px-6 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            No hay anuncios publicados para el filtro seleccionado.
          </div>
        ) : (
          anunciosFiltrados.map((anuncio) => {
            const curso = anuncio.cursoId ? mapaCursos.get(anuncio.cursoId) : null;
            return (
              <article key={anuncio.id} className="aw-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <Megaphone
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                      style={{ color: 'var(--accent-gold)' }}
                    />
                    <span className="font-semibold" style={{ color: 'var(--accent-gold-text)' }}>
                      {curso ? `${curso.codigo} · ${curso.nombre}` : 'Comunicado del Colegio'}
                    </span>
                    {anuncio.destacado && (
                      <>
                        <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                          ·
                        </span>
                        <span className="font-semibold" style={{ color: 'var(--brand-primary-text)' }}>
                          Destacado
                        </span>
                      </>
                    )}
                  </div>
                  <time
                    dateTime={anuncio.fecha}
                    className="tabular-nums"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {formatearFechaLarga(anuncio.fecha)}
                  </time>
                </div>

                <h3
                  className="font-editorial mt-2 text-lg font-bold leading-snug"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {anuncio.titulo}
                </h3>

                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {anuncio.contenido}
                </p>

                <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Publicado por <strong style={{ color: 'var(--text-secondary)' }}>{anuncio.autor}</strong> —{' '}
                  {anuncio.cargo}
                </p>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
