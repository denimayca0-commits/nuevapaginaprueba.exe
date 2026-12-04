import { useState, type FormEvent } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Plus, X } from 'lucide-react';
import { COLEGIO } from '../../../lib/colegio';
import { claveEntrega, NOMBRES_UNIDAD, UNIDADES } from '../../../lib/notas';
import type {
  Actividad,
  ActividadBase,
  CategoriaActividad,
  EntregaEstudiante,
  EstudianteLista,
  ModuloCurso,
  RolUsuario,
  UnidadId,
} from '../../../lib/types';
import {
  ETIQUETA_CATEGORIA,
  ETIQUETA_ESTADO,
  fechaHoyIso,
  formatearFechaCorta,
} from '../../utils/format';

interface CursoTareasTabProps {
  cursoId: string;
  rol: RolUsuario;
  estudiantes: EstudianteLista[];
  actividadesBase: ActividadBase[];
  actividadesEstudiante: Actividad[];
  entregas: Record<string, EntregaEstudiante>;
  modulosCurso: ModuloCurso[];
  actividadInicialId?: string;
  onEntregarEstudiante: (
    actividadId: string,
    datos: { enlaceEntrega?: string; textoEntrega?: string }
  ) => void;
  onCrearTarea: (datos: {
    titulo: string;
    unidad: UnidadId;
    categoria: CategoriaActividad;
    puntajeMaximo: number;
    fechaEntrega: string;
    descripcion: string;
    moduloId?: string;
  }) => void;
  onCalificarEntrega: (
    actividad: ActividadBase,
    estudianteId: string,
    puntos: number | null,
    retroalimentacion?: string
  ) => void;
}

export function CursoTareasTab({
  cursoId,
  rol,
  estudiantes,
  actividadesBase,
  actividadesEstudiante,
  entregas,
  modulosCurso,
  actividadInicialId,
  onEntregarEstudiante,
  onCrearTarea,
  onCalificarEntrega,
}: CursoTareasTabProps) {
  const [unidadFiltro, setUnidadFiltro] = useState<UnidadId | 'TODAS'>('TODAS');

  const actInicialEst = actividadInicialId
    ? actividadesEstudiante.find((a) => a.id === actividadInicialId)
    : undefined;

  // Estado Estudiante: panel de entrega inline
  const [abiertaEstId, setAbiertaEstId] = useState<string | null>(() =>
    actInicialEst && actInicialEst.estado !== 'calificada' ? actInicialEst.id : null
  );
  const [enlace, setEnlace] = useState(() => actInicialEst?.enlaceEntrega ?? '');
  const [texto, setTexto] = useState(() => actInicialEst?.textoEntrega ?? '');
  const [errorEntrega, setErrorEntrega] = useState('');

  // Estado Profesor: crear tarea
  const [mostrarFormCrear, setMostrarFormCrear] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [unidadNueva, setUnidadNueva] = useState<UnidadId>(3);
  const [categoriaNueva, setCategoriaNueva] = useState<CategoriaActividad>('tarea');
  const [puntajeNuevo, setPuntajeNuevo] = useState('15');
  const [fechaNueva, setFechaNueva] = useState(fechaHoyIso());
  const [descripcionNueva, setDescripcionNueva] = useState('');
  const [moduloVincular, setModuloVincular] = useState('');
  const [errorCrear, setErrorCrear] = useState('');

  // Estado Profesor: ver entregas de una tarea y calificar rápido
  const [tareaExpandidaProf, setTareaExpandidaProf] = useState<string | null>(
    () => actividadInicialId ?? null
  );
  const [borradoresNota, setBorradoresNota] = useState<Record<string, string>>({});

  const tareasCursoBase = actividadesBase
    .filter((a) => a.cursoId === cursoId)
    .filter((a) => unidadFiltro === 'TODAS' || a.unidad === unidadFiltro)
    .sort((a, b) => a.unidad - b.unidad || a.fechaEntrega.localeCompare(b.fechaEntrega));

  const tareasCursoEst = actividadesEstudiante
    .filter((a) => a.cursoId === cursoId)
    .filter((a) => unidadFiltro === 'TODAS' || a.unidad === unidadFiltro)
    .sort((a, b) => a.unidad - b.unidad || a.fechaEntrega.localeCompare(b.fechaEntrega));

  const abrirEntregaEstudiante = (act: Actividad) => {
    if (abiertaEstId === act.id) {
      setAbiertaEstId(null);
      return;
    }
    setAbiertaEstId(act.id);
    setEnlace(act.enlaceEntrega ?? '');
    setTexto(act.textoEntrega ?? '');
    setErrorEntrega('');
  };

  const handleSubmitEntrega = (e: FormEvent, actividadId: string) => {
    e.preventDefault();
    if (!enlace.trim() && !texto.trim()) {
      setErrorEntrega('Ingresa un enlace o redacta tu respuesta antes de entregar.');
      return;
    }
    onEntregarEstudiante(actividadId, {
      enlaceEntrega: enlace.trim() || undefined,
      textoEntrega: texto.trim() || undefined,
    });
    setAbiertaEstId(null);
    setErrorEntrega('');
  };

  const handleCrearTarea = (e: FormEvent) => {
    e.preventDefault();
    const maxPts = Number(puntajeNuevo);
    if (!titulo.trim()) {
      setErrorCrear('Ingresa el título de la tarea.');
      return;
    }
    if (!Number.isFinite(maxPts) || maxPts <= 0 || maxPts > 100) {
      setErrorCrear('El punteo máximo debe estar entre 1 y 100.');
      return;
    }
    if (!fechaNueva) {
      setErrorCrear('Selecciona la fecha límite.');
      return;
    }
    onCrearTarea({
      titulo: titulo.trim(),
      unidad: unidadNueva,
      categoria: categoriaNueva,
      puntajeMaximo: maxPts,
      fechaEntrega: fechaNueva,
      descripcion:
        descripcionNueva.trim() || 'Actividad asignada desde el aula virtual del curso.',
      moduloId: moduloVincular || undefined,
    });
    setTitulo('');
    setDescripcionNueva('');
    setPuntajeNuevo('15');
    setModuloVincular('');
    setErrorCrear('');
    setMostrarFormCrear(false);
  };

  return (
    <div className="space-y-5">
      {/* Barra de filtro por unidad y botón crear tarea (Profesor) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setUnidadFiltro('TODAS')}
            className="rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor: unidadFiltro === 'TODAS' ? 'var(--brand-primary)' : 'transparent',
              color: unidadFiltro === 'TODAS' ? '#FFFFFF' : 'var(--text-secondary)',
            }}
          >
            Todas
          </button>
          {UNIDADES.map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnidadFiltro(u)}
              className="rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: unidadFiltro === u ? 'var(--brand-primary)' : 'transparent',
                color: unidadFiltro === u ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {NOMBRES_UNIDAD[u]}
            </button>
          ))}
        </div>

        {rol === 'profesor' && (
          <button
            type="button"
            onClick={() => setMostrarFormCrear((v) => !v)}
            className="aw-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            Nueva tarea
          </button>
        )}
      </div>

      {/* Formulario crear tarea (Profesor) */}
      {rol === 'profesor' && mostrarFormCrear && (
        <form onSubmit={handleCrearTarea} className="aw-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Crear tarea o actividad
            </h3>
            <button
              type="button"
              onClick={() => setMostrarFormCrear(false)}
              aria-label="Cerrar formulario de tarea"
              className="p-1"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <label htmlFor="tar-titulo" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Título
              </label>
              <input
                id="tar-titulo"
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Hoja de trabajo: Derivadas compuestas"
                className="aw-input w-full px-2.5 py-1.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="tar-unidad" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Unidad
              </label>
              <select
                id="tar-unidad"
                value={unidadNueva}
                onChange={(e) => setUnidadNueva(Number(e.target.value) as UnidadId)}
                className="aw-input w-full px-2.5 py-1.5 text-sm"
              >
                {UNIDADES.map((u) => (
                  <option key={u} value={u}>
                    Unidad {u}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="tar-pts" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Punteo máx.
              </label>
              <input
                id="tar-pts"
                type="number"
                min={1}
                max={100}
                value={puntajeNuevo}
                onChange={(e) => setPuntajeNuevo(e.target.value)}
                className="aw-input tabular-nums w-full px-2.5 py-1.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="tar-fecha" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Fecha límite
              </label>
              <input
                id="tar-fecha"
                type="date"
                value={fechaNueva}
                onChange={(e) => setFechaNueva(e.target.value)}
                className="aw-input w-full px-2 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label htmlFor="tar-cat" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Tipo
              </label>
              <select
                id="tar-cat"
                value={categoriaNueva}
                onChange={(e) => setCategoriaNueva(e.target.value as CategoriaActividad)}
                className="aw-input w-full px-2.5 py-1.5 text-xs"
              >
                <option value="tarea">Tarea</option>
                <option value="laboratorio">Laboratorio</option>
                <option value="proyecto">Proyecto</option>
                <option value="examen">Examen</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="tar-mod" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Vincular a módulo (opcional)
              </label>
              <select
                id="tar-mod"
                value={moduloVincular}
                onChange={(e) => setModuloVincular(e.target.value)}
                className="aw-input w-full px-2.5 py-1.5 text-xs"
              >
                <option value="">Sin vincular</option>
                {modulosCurso.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.titulo}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-5">
              <label htmlFor="tar-desc" className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                Instrucciones breves
              </label>
              <input
                id="tar-desc"
                type="text"
                value={descripcionNueva}
                onChange={(e) => setDescripcionNueva(e.target.value)}
                placeholder="Indicaciones para la entrega"
                className="aw-input w-full px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>

          {errorCrear && (
            <p className="text-xs font-medium" style={{ color: 'var(--status-risk-text)' }}>
              {errorCrear}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMostrarFormCrear(false)}
              className="aw-btn-ghost px-3 py-1.5 text-xs"
            >
              Cancelar
            </button>
            <button type="submit" className="aw-btn-primary px-3.5 py-1.5 text-xs">
              Publicar tarea
            </button>
          </div>
        </form>
      )}

      {/* --- VISTA ESTUDIANTE --- */}
      {rol === 'estudiante' ? (
        tareasCursoEst.length === 0 ? (
          <p className="py-8 text-sm border-t aw-divider" style={{ color: 'var(--text-muted)' }}>
            No hay tareas registradas en esta unidad.
          </p>
        ) : (
          <ul className="divide-y aw-divider border-t aw-divider">
            {tareasCursoEst.map((act) => {
              const abierta = abiertaEstId === act.id;
              return (
                <li key={act.id} className="py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                          {act.titulo}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          · U{act.unidad} · {ETIQUETA_CATEGORIA[act.categoria]}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {act.descripcion}
                      </p>
                      <div className="tabular-nums mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        Fecha límite: {formatearFechaCorta(act.fechaEntrega)} · Valor: {act.puntajeMaximo} pts
                        {act.retroalimentacion && (
                          <span className="ml-2" style={{ color: 'var(--text-secondary)' }}>
                            · Comentario: {act.retroalimentacion}
                          </span>
                        )}
                      </div>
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
                          onClick={() => abrirEntregaEstudiante(act)}
                          className={
                            act.estado === 'pendiente'
                              ? 'aw-btn-primary px-2.5 py-1 text-xs'
                              : 'aw-btn-ghost px-2.5 py-1 text-xs'
                          }
                        >
                          {act.estado === 'pendiente' ? 'Entregar' : 'Ver / editar entrega'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Formulario inline de entrega (enlace o texto) */}
                  {abierta && (
                    <form
                      onSubmit={(e) => handleSubmitEntrega(e, act.id)}
                      className="mt-3 p-3.5 rounded-[5px] border aw-divider space-y-2.5"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <div>
                        <label
                          htmlFor={`ent-enlace-${act.id}`}
                          className="block text-xs font-medium mb-1"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Enlace del trabajo (Drive, documento o repositorio)
                        </label>
                        <input
                          id={`ent-enlace-${act.id}`}
                          type="url"
                          value={enlace}
                          onChange={(e) => setEnlace(e.target.value)}
                          placeholder={`https://docs.${COLEGIO.dominioCorreo}/...`}
                          className="aw-input w-full px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`ent-texto-${act.id}`}
                          className="block text-xs font-medium mb-1"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Respuesta o nota de entrega
                        </label>
                        <textarea
                          id={`ent-texto-${act.id}`}
                          rows={2}
                          value={texto}
                          onChange={(e) => setTexto(e.target.value)}
                          placeholder="Escribe tu respuesta o comentario para el catedrático..."
                          className="aw-input w-full px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      {errorEntrega && (
                        <p className="text-xs font-medium" style={{ color: 'var(--status-risk-text)' }}>
                          {errorEntrega}
                        </p>
                      )}

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAbiertaEstId(null)}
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
        )
      ) : (
        /* --- VISTA PROFESOR: lista de tareas + entregas por alumno --- */
        tareasCursoBase.length === 0 ? (
          <p className="py-8 text-sm border-t aw-divider" style={{ color: 'var(--text-muted)' }}>
            No hay tareas en esta unidad.
          </p>
        ) : (
          <ul className="divide-y aw-divider border-t aw-divider">
            {tareasCursoBase.map((act) => {
              const expandida = tareaExpandidaProf === act.id;
              let entregadas = 0;
              let calificadas = 0;
              estudiantes.forEach((est) => {
                const ent = entregas[claveEntrega(act.id, est.id)];
                if (ent?.estado === 'entregada') entregadas++;
                if (ent?.estado === 'calificada') calificadas++;
              });

              return (
                <li key={act.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setTareaExpandidaProf(expandida ? null : act.id)}
                      aria-expanded={expandida}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span style={{ color: 'var(--text-muted)' }}>
                        {expandida ? (
                          <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
                        ) : (
                          <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                          {act.titulo}
                        </div>
                        <div className="tabular-nums text-xs" style={{ color: 'var(--text-muted)' }}>
                          Unidad {act.unidad} · {ETIQUETA_CATEGORIA[act.categoria]} ·{' '}
                          {act.puntajeMaximo} pts · Límite {formatearFechaCorta(act.fechaEntrega)}
                        </div>
                      </div>
                    </button>

                    <div className="tabular-nums flex items-center gap-3 text-xs">
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {calificadas}/{estudiantes.length} calificadas
                      </span>
                      {entregadas > 0 && (
                        <span className="font-medium" style={{ color: 'var(--accent-gold-text)' }}>
                          {entregadas} por calificar
                        </span>
                      )}
                    </div>
                  </div>

                  {expandida && (
                    <div className="mt-3 ml-6 overflow-x-auto border-t aw-divider pt-2">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b aw-divider" style={{ color: 'var(--text-muted)' }}>
                            <th className="py-2 pr-3 font-medium">Estudiante</th>
                            <th className="py-2 px-3 font-medium">Estado</th>
                            <th className="py-2 px-3 font-medium">Entrega</th>
                            <th className="py-2 pl-3 text-right font-medium">
                              Punteo (/{act.puntajeMaximo})
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y aw-divider">
                          {estudiantes.map((est) => {
                            const key = claveEntrega(act.id, est.id);
                            const ent = entregas[key];
                            const estado = ent?.estado ?? 'pendiente';
                            const valorInput =
                              borradoresNota[key] !== undefined
                                ? borradoresNota[key]
                                : ent?.puntosObtenidos !== null && ent?.puntosObtenidos !== undefined
                                  ? String(ent.puntosObtenidos)
                                  : '';

                            return (
                              <tr key={est.id}>
                                <td className="py-2 pr-3 font-medium" style={{ color: 'var(--text-primary)' }}>
                                  {est.nombreCompleto}
                                </td>
                                <td
                                  className="py-2 px-3 font-medium"
                                  style={{
                                    color:
                                      estado === 'calificada'
                                        ? 'var(--status-ok-text)'
                                        : estado === 'entregada'
                                          ? 'var(--status-info-text)'
                                          : 'var(--text-muted)',
                                  }}
                                >
                                  {ETIQUETA_ESTADO[estado]}
                                </td>
                                <td className="py-2 px-3 max-w-[260px]" style={{ color: 'var(--text-secondary)' }}>
                                  {ent?.enlaceEntrega ? (
                                    <a
                                      href={ent.enlaceEntrega}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 hover:underline"
                                      style={{ color: 'var(--brand-primary-text)' }}
                                    >
                                      <span>Ver enlace</span>
                                      <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
                                    </a>
                                  ) : null}
                                  {ent?.textoEntrega && (
                                    <p className="truncate text-[11px]" title={ent.textoEntrega}>
                                      {ent.textoEntrega}
                                    </p>
                                  )}
                                  {!ent?.enlaceEntrega && !ent?.textoEntrega && (
                                    <span style={{ color: 'var(--text-muted)' }}>—</span>
                                  )}
                                </td>
                                <td className="py-2 pl-3 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <input
                                      type="number"
                                      min={0}
                                      max={act.puntajeMaximo}
                                      step="0.5"
                                      aria-label={`Nota de ${est.nombreCompleto} en ${act.titulo}`}
                                      value={valorInput}
                                      onChange={(e) =>
                                        setBorradoresNota((prev) => ({
                                          ...prev,
                                          [key]: e.target.value,
                                        }))
                                      }
                                      onBlur={() => {
                                        const raw = borradoresNota[key];
                                        if (raw === undefined) return;
                                        if (raw.trim() === '') {
                                          onCalificarEntrega(act, est.id, null);
                                        } else {
                                          const num = Number(raw);
                                          if (Number.isFinite(num)) {
                                            onCalificarEntrega(act, est.id, num);
                                          }
                                        }
                                        setBorradoresNota((prev) => {
                                          const next = { ...prev };
                                          delete next[key];
                                          return next;
                                        });
                                      }}
                                      placeholder="—"
                                      className="aw-input tabular-nums w-16 px-2 py-1 text-right text-xs"
                                    />
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )
      )}
    </div>
  );
}
