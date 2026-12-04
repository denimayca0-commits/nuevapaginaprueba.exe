import { useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Link2,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  calcularAvanceModulo,
  claveMaterialVisto,
  obtenerModulosCurso,
} from '../../../lib/notas';
import type {
  ActividadBase,
  MaterialModulo,
  ModuloCurso,
  RolUsuario,
  TipoMaterial,
  UnidadId,
} from '../../../lib/types';
import { ETIQUETA_MATERIAL, fechaHoyIso, formatearFechaCorta } from '../../utils/format';

interface CursoModulosTabProps {
  cursoId: string;
  rol: RolUsuario;
  estudianteId: string;
  modulos: ModuloCurso[];
  actividadesCurso: ActividadBase[];
  materialesVistos: Record<string, boolean>;
  onToggleVisto: (materialId: string) => void;
  onIrATarea: (actividadId?: string) => void;
  onCrearModulo: (datos: { unidad: UnidadId; titulo: string; resumen: string }) => void;
  onEditarModulo: (moduloId: string, datos: { titulo: string; resumen: string }) => void;
  onReordenarModulo: (moduloId: string, direccion: 'subir' | 'bajar') => void;
  onToggleOcultoModulo: (moduloId: string) => void;
  onEliminarModulo: (moduloId: string) => void;
  onAgregarMaterial: (moduloId: string, material: Omit<MaterialModulo, 'id'>) => void;
  onEliminarMaterial: (moduloId: string, materialId: string) => void;
}

function iconoMaterial(tipo: TipoMaterial) {
  switch (tipo) {
    case 'pdf':
      return <FileText className="h-4 w-4 shrink-0" strokeWidth={1.5} />;
    case 'enlace':
      return <Link2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />;
    case 'video':
      return <PlayCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />;
    case 'lectura':
      return <BookOpen className="h-4 w-4 shrink-0" strokeWidth={1.5} />;
    case 'tarea':
      return <ClipboardCheck className="h-4 w-4 shrink-0" strokeWidth={1.5} />;
  }
}

export function CursoModulosTab({
  cursoId,
  rol,
  estudianteId,
  modulos,
  actividadesCurso,
  materialesVistos,
  onToggleVisto,
  onIrATarea,
  onCrearModulo,
  onEditarModulo,
  onReordenarModulo,
  onToggleOcultoModulo,
  onEliminarModulo,
  onAgregarMaterial,
  onEliminarMaterial,
}: CursoModulosTabProps) {
  const listaModulos = obtenerModulosCurso(modulos, cursoId, rol === 'profesor');

  const [expandidos, setExpandidos] = useState<Record<string, boolean>>(() => {
    const mapa: Record<string, boolean> = {};
    listaModulos.forEach((m) => {
      mapa[m.id] = true;
    });
    return mapa;
  });

  // Visor limpio para abrir materiales
  const [materialAbierto, setMaterialAbierto] = useState<MaterialModulo | null>(null);

  // Estados de edición del profesor
  const [mostrarFormNuevoModulo, setMostrarFormNuevoModulo] = useState(false);
  const [nuevoUnidad, setNuevoUnidad] = useState<UnidadId>(3);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevoResumen, setNuevoResumen] = useState('');
  const [errorModulo, setErrorModulo] = useState('');

  const [editandoModuloId, setEditandoModuloId] = useState<string | null>(null);
  const [editTitulo, setEditTitulo] = useState('');
  const [editResumen, setEditResumen] = useState('');

  const [confirmandoEliminarId, setConfirmandoEliminarId] = useState<string | null>(null);

  const [agregandoMaterialEn, setAgregandoMaterialEn] = useState<string | null>(null);
  const [matTipo, setMatTipo] = useState<TipoMaterial>('pdf');
  const [matTitulo, setMatTitulo] = useState('');
  const [matUrl, setMatUrl] = useState('');
  const [matTexto, setMatTexto] = useState('');
  const [matMeta, setMatMeta] = useState('');
  const [matActividadId, setMatActividadId] = useState('');
  const [errorMaterial, setErrorMaterial] = useState('');

  const toggleExpandido = (id: string) => {
    setExpandidos((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const handleSubmitNuevoModulo = (e: FormEvent) => {
    e.preventDefault();
    const t = nuevoTitulo.trim();
    if (!t) {
      setErrorModulo('Ingresa un título para el módulo.');
      return;
    }
    onCrearModulo({
      unidad: nuevoUnidad,
      titulo: t,
      resumen: nuevoResumen.trim(),
    });
    setNuevoTitulo('');
    setNuevoResumen('');
    setErrorModulo('');
    setMostrarFormNuevoModulo(false);
  };

  const iniciarEdicion = (mod: ModuloCurso) => {
    setEditandoModuloId(mod.id);
    setEditTitulo(mod.titulo);
    setEditResumen(mod.resumen);
  };

  const guardarEdicion = (moduloId: string) => {
    if (!editTitulo.trim()) return;
    onEditarModulo(moduloId, {
      titulo: editTitulo.trim(),
      resumen: editResumen.trim(),
    });
    setEditandoModuloId(null);
  };

  const abrirFormMaterial = (moduloId: string) => {
    setAgregandoMaterialEn(moduloId);
    setMatTipo('pdf');
    setMatTitulo('');
    setMatUrl('');
    setMatTexto('');
    setMatMeta('');
    setMatActividadId(actividadesCurso[0]?.id ?? '');
    setErrorMaterial('');
    setExpandidos((prev) => ({ ...prev, [moduloId]: true }));
  };

  const handleSubmitMaterial = (e: FormEvent, moduloId: string) => {
    e.preventDefault();
    if (matTipo === 'tarea') {
      const act = actividadesCurso.find((a) => a.id === matActividadId);
      if (!act) {
        setErrorMaterial('Selecciona una tarea existente para vincular.');
        return;
      }
      onAgregarMaterial(moduloId, {
        tipo: 'tarea',
        titulo: matTitulo.trim() || act.titulo,
        fechaPublicacion: fechaHoyIso(),
        meta: `${act.puntajeMaximo} pts · Entrega ${formatearFechaCorta(act.fechaEntrega)}`,
        actividadId: act.id,
      });
    } else {
      if (!matTitulo.trim()) {
        setErrorMaterial('Ingresa un título para el material.');
        return;
      }
      if ((matTipo === 'enlace' || matTipo === 'video') && !matUrl.trim()) {
        setErrorMaterial('Ingresa la URL del recurso.');
        return;
      }
      if (matTipo === 'lectura' && !matTexto.trim() && !matUrl.trim()) {
        setErrorMaterial('Escribe el contenido de la lectura o adjunta una URL.');
        return;
      }

      const metaPorDefecto: Record<Exclude<TipoMaterial, 'tarea'>, string> = {
        pdf: '850 KB · PDF',
        enlace: 'Recurso externo',
        video: '10 min · YouTube',
        lectura: 'Lectura · 5 min',
      };

      onAgregarMaterial(moduloId, {
        tipo: matTipo,
        titulo: matTitulo.trim(),
        fechaPublicacion: fechaHoyIso(),
        meta: matMeta.trim() || metaPorDefecto[matTipo],
        url: matUrl.trim() || undefined,
        contenidoTexto: matTexto.trim() || undefined,
      });
    }

    setAgregandoMaterialEn(null);
    setErrorMaterial('');
  };

  const handleAbrirMaterial = (mat: MaterialModulo) => {
    if (mat.tipo === 'tarea') {
      onIrATarea(mat.actividadId);
      return;
    }
    setMaterialAbierto(mat);
    if (rol === 'estudiante' && !materialesVistos[claveMaterialVisto(estudianteId, mat.id)]) {
      onToggleVisto(mat.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado de pestaña y acción docente */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {listaModulos.length} {listaModulos.length === 1 ? 'módulo' : 'módulos'}
          {rol === 'profesor' &&
            ` · ${listaModulos.filter((m) => m.oculto).length} oculto(s) para estudiantes`}
        </p>

        {rol === 'profesor' && (
          <button
            type="button"
            onClick={() => setMostrarFormNuevoModulo((v) => !v)}
            className="aw-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            Nuevo módulo
          </button>
        )}
      </div>

      {/* Formulario inline para crear módulo (Profesor) */}
      {rol === 'profesor' && mostrarFormNuevoModulo && (
        <form
          onSubmit={handleSubmitNuevoModulo}
          className="aw-panel p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Crear módulo
            </h3>
            <button
              type="button"
              onClick={() => setMostrarFormNuevoModulo(false)}
              aria-label="Cerrar formulario de módulo"
              className="p-1 rounded hover:bg-[var(--bg-subtle)]"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label htmlFor="mod-unidad" className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Unidad
              </label>
              <select
                id="mod-unidad"
                value={nuevoUnidad}
                onChange={(e) => setNuevoUnidad(Number(e.target.value) as UnidadId)}
                className="aw-input w-full px-2.5 py-1.5 text-sm"
              >
                <option value={1}>Unidad I</option>
                <option value={2}>Unidad II</option>
                <option value={3}>Unidad III</option>
                <option value={4}>Unidad IV</option>
              </select>
            </div>
            <div className="sm:col-span-9">
              <label htmlFor="mod-titulo" className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Título del módulo
              </label>
              <input
                id="mod-titulo"
                type="text"
                value={nuevoTitulo}
                onChange={(e) => setNuevoTitulo(e.target.value)}
                placeholder="Ej. Unidad 3 · Semana 3: Aplicaciones de la derivada"
                className="aw-input w-full px-2.5 py-1.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mod-resumen" className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
              Descripción breve (opcional)
            </label>
            <input
              id="mod-resumen"
              type="text"
              value={nuevoResumen}
              onChange={(e) => setNuevoResumen(e.target.value)}
              placeholder="Temas principales y objetivos de la semana"
              className="aw-input w-full px-2.5 py-1.5 text-sm"
            />
          </div>

          {errorModulo && (
            <p className="text-xs font-medium" style={{ color: 'var(--status-risk-text)' }}>
              {errorModulo}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setMostrarFormNuevoModulo(false)}
              className="aw-btn-ghost px-3 py-1.5 text-xs"
            >
              Cancelar
            </button>
            <button type="submit" className="aw-btn-primary px-3.5 py-1.5 text-xs">
              Guardar módulo
            </button>
          </div>
        </form>
      )}

      {/* Lista vertical de módulos desplegables */}
      {listaModulos.length === 0 ? (
        <p className="py-8 text-sm border-t aw-divider" style={{ color: 'var(--text-muted)' }}>
          {rol === 'profesor'
            ? 'Aún no hay módulos en este curso. Crea el primero desde "Nuevo módulo".'
            : 'No hay módulos publicados todavía en este curso.'}
        </p>
      ) : (
        <div className="space-y-4">
          {listaModulos.map((modulo, idx) => {
            const abierto = expandidos[modulo.id] ?? true;
            const avance = calcularAvanceModulo(modulo, estudianteId, materialesVistos);
            const estaEditando = editandoModuloId === modulo.id;

            return (
              <section
                key={modulo.id}
                className="rounded-[6px] border aw-divider overflow-hidden"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  opacity: modulo.oculto ? 0.68 : 1,
                }}
              >
                {/* Cabecera del módulo */}
                <div
                  className="flex flex-wrap items-start justify-between gap-3 px-4 py-3"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderBottom: abierto ? '1px solid var(--border-subtle)' : 'none',
                  }}
                >
                  {estaEditando ? (
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        aria-label="Editar título del módulo"
                        value={editTitulo}
                        onChange={(e) => setEditTitulo(e.target.value)}
                        className="aw-input w-full px-2.5 py-1 text-sm font-medium"
                      />
                      <input
                        type="text"
                        aria-label="Editar descripción del módulo"
                        value={editResumen}
                        onChange={(e) => setEditResumen(e.target.value)}
                        placeholder="Descripción breve"
                        className="aw-input w-full px-2.5 py-1 text-xs"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => guardarEdicion(modulo.id)}
                          className="aw-btn-primary px-2.5 py-1 text-xs"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditandoModuloId(null)}
                          className="aw-btn-ghost px-2.5 py-1 text-xs"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleExpandido(modulo.id)}
                      aria-expanded={abierto}
                      className="flex min-w-0 flex-1 items-start gap-2 text-left"
                    >
                      <span className="mt-0.5 shrink-0" style={{ color: 'var(--text-muted)' }}>
                        {abierto ? (
                          <ChevronDown className="h-4 w-4" strokeWidth={1.6} />
                        ) : (
                          <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <h3
                            className="text-sm font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {modulo.titulo}
                          </h3>
                          {modulo.oculto && (
                            <span
                              className="text-[11px] font-medium"
                              style={{ color: 'var(--status-warn-text)' }}
                            >
                              · Oculto para estudiantes
                            </span>
                          )}
                        </div>
                        {modulo.resumen && (
                          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {modulo.resumen}
                          </p>
                        )}
                      </div>
                    </button>
                  )}

                  {/* Derecha: progreso para Estudiante o controles CRUD para Profesor */}
                  {rol === 'estudiante' ? (
                    <div className="flex shrink-0 items-center gap-2.5 self-center">
                      <span
                        className="tabular-nums text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {avance.vistos} de {avance.total} vistos
                      </span>
                      <div
                        className="h-1.5 w-16 overflow-hidden rounded-[2px]"
                        style={{ backgroundColor: 'var(--border-subtle)' }}
                        aria-hidden="true"
                      >
                        <div
                          className="h-full"
                          style={{
                            width: `${avance.porcentaje}%`,
                            backgroundColor: 'var(--brand-primary)',
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    !estaEditando && (
                      <div className="flex shrink-0 flex-wrap items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onReordenarModulo(modulo.id, 'subir')}
                          aria-label={`Subir módulo ${modulo.titulo}`}
                          title="Subir módulo"
                          className="aw-btn-ghost p-1.5 disabled:opacity-35"
                        >
                          <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === listaModulos.length - 1}
                          onClick={() => onReordenarModulo(modulo.id, 'bajar')}
                          aria-label={`Bajar módulo ${modulo.titulo}`}
                          title="Bajar módulo"
                          className="aw-btn-ghost p-1.5 disabled:opacity-35"
                        >
                          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleOcultoModulo(modulo.id)}
                          aria-label={
                            modulo.oculto
                              ? `Publicar módulo ${modulo.titulo}`
                              : `Ocultar módulo ${modulo.titulo}`
                          }
                          title={modulo.oculto ? 'Publicar para estudiantes' : 'Ocultar a estudiantes'}
                          className="aw-btn-ghost inline-flex items-center gap-1 px-2 py-1 text-xs"
                        >
                          {modulo.oculto ? (
                            <>
                              <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Publicar</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Ocultar</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(modulo)}
                          aria-label={`Editar módulo ${modulo.titulo}`}
                          title="Editar módulo"
                          className="aw-btn-ghost p-1.5"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => abrirFormMaterial(modulo.id)}
                          className="aw-btn-ghost inline-flex items-center gap-1 px-2 py-1 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>Material</span>
                        </button>

                        {confirmandoEliminarId === modulo.id ? (
                          <span className="inline-flex items-center gap-1 ml-1 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onEliminarModulo(modulo.id);
                                setConfirmandoEliminarId(null);
                              }}
                              className="rounded-[4px] px-2 py-1 font-medium text-white"
                              style={{ backgroundColor: 'var(--status-risk-text)' }}
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmandoEliminarId(null)}
                              className="aw-btn-ghost px-2 py-1"
                            >
                              No
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmandoEliminarId(modulo.id)}
                            aria-label={`Eliminar módulo ${modulo.titulo}`}
                            title="Eliminar módulo"
                            className="aw-btn-ghost p-1.5"
                            style={{ color: 'var(--status-risk-text)' }}
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    )
                  )}
                </div>

                {/* Contenido del módulo: materiales + formulario agregar material */}
                {abierto && (
                  <div>
                    {modulo.materiales.length === 0 ? (
                      <p className="px-4 py-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                        Este módulo todavía no tiene materiales.
                      </p>
                    ) : (
                      <ul className="divide-y aw-divider">
                        {modulo.materiales.map((mat) => {
                          const visto = Boolean(
                            materialesVistos[claveMaterialVisto(estudianteId, mat.id)]
                          );

                          return (
                            <li
                              key={mat.id}
                              className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-subtle)]/40 transition-colors"
                            >
                              <button
                                type="button"
                                onClick={() => handleAbrirMaterial(mat)}
                                className="flex min-w-0 flex-1 items-center gap-3 text-left"
                              >
                                <span
                                  style={{
                                    color:
                                      mat.tipo === 'tarea'
                                        ? 'var(--accent-gold-text)'
                                        : 'var(--brand-primary-text)',
                                  }}
                                  aria-hidden="true"
                                >
                                  {iconoMaterial(mat.tipo)}
                                </span>
                                <div className="min-w-0">
                                  <div
                                    className="truncate text-sm font-medium hover:underline"
                                    style={{ color: 'var(--text-primary)' }}
                                  >
                                    {mat.titulo}
                                  </div>
                                  <div
                                    className="tabular-nums mt-0.5 flex flex-wrap items-center gap-1.5 text-xs"
                                    style={{ color: 'var(--text-muted)' }}
                                  >
                                    <span>{ETIQUETA_MATERIAL[mat.tipo]}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{mat.meta}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>Publicado {formatearFechaCorta(mat.fechaPublicacion)}</span>
                                  </div>
                                </div>
                              </button>

                              <div className="flex shrink-0 items-center gap-2">
                                {rol === 'estudiante' ? (
                                  <button
                                    type="button"
                                    onClick={() => onToggleVisto(mat.id)}
                                    aria-pressed={visto}
                                    aria-label={
                                      visto
                                        ? `Desmarcar visto: ${mat.titulo}`
                                        : `Marcar como visto: ${mat.titulo}`
                                    }
                                    className="inline-flex items-center gap-1 rounded-[4px] border px-2 py-1 text-xs font-medium transition-colors"
                                    style={{
                                      borderColor: visto
                                        ? 'var(--status-ok-border)'
                                        : 'var(--border-subtle)',
                                      backgroundColor: visto
                                        ? 'var(--status-ok-bg)'
                                        : 'transparent',
                                      color: visto
                                        ? 'var(--status-ok-text)'
                                        : 'var(--text-secondary)',
                                    }}
                                  >
                                    <Check className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                                    <span>{visto ? 'Visto' : 'Marcar visto'}</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => onEliminarMaterial(modulo.id, mat.id)}
                                    aria-label={`Quitar material ${mat.titulo}`}
                                    title="Quitar material"
                                    className="p-1.5 rounded hover:bg-[var(--bg-subtle)]"
                                    style={{ color: 'var(--text-muted)' }}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {/* Formulario sencillo para agregar material (Profesor) */}
                    {rol === 'profesor' && agregandoMaterialEn === modulo.id && (
                      <form
                        onSubmit={(e) => handleSubmitMaterial(e, modulo.id)}
                        className="p-4 space-y-3 border-t aw-divider"
                        style={{ backgroundColor: 'var(--bg-subtle)' }}
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                            Agregar material a este módulo
                          </h4>
                          <button
                            type="button"
                            onClick={() => setAgregandoMaterialEn(null)}
                            aria-label="Cerrar formulario de material"
                            className="p-1"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                          <div className="sm:col-span-3">
                            <label htmlFor={`mat-tipo-${modulo.id}`} className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                              Tipo
                            </label>
                            <select
                              id={`mat-tipo-${modulo.id}`}
                              value={matTipo}
                              onChange={(e) => setMatTipo(e.target.value as TipoMaterial)}
                              className="aw-input w-full px-2.5 py-1.5 text-xs"
                            >
                              <option value="pdf">PDF</option>
                              <option value="enlace">Enlace</option>
                              <option value="video">Video de YouTube</option>
                              <option value="lectura">Texto o lectura</option>
                              <option value="tarea">Tarea vinculada</option>
                            </select>
                          </div>

                          {matTipo === 'tarea' ? (
                            <div className="sm:col-span-9">
                              <label htmlFor={`mat-act-${modulo.id}`} className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                                Tarea del curso
                              </label>
                              <select
                                id={`mat-act-${modulo.id}`}
                                value={matActividadId}
                                onChange={(e) => setMatActividadId(e.target.value)}
                                className="aw-input w-full px-2.5 py-1.5 text-xs"
                              >
                                {actividadesCurso.map((a) => (
                                  <option key={a.id} value={a.id}>
                                    U{a.unidad} · {a.titulo} ({a.puntajeMaximo} pts)
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <>
                              <div className="sm:col-span-6">
                                <label htmlFor={`mat-titulo-${modulo.id}`} className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                                  Título
                                </label>
                                <input
                                  id={`mat-titulo-${modulo.id}`}
                                  type="text"
                                  value={matTitulo}
                                  onChange={(e) => setMatTitulo(e.target.value)}
                                  placeholder="Ej. Guía de ejercicios resueltos"
                                  className="aw-input w-full px-2.5 py-1.5 text-xs"
                                />
                              </div>
                              <div className="sm:col-span-3">
                                <label htmlFor={`mat-meta-${modulo.id}`} className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                                  Tamaño o duración
                                </label>
                                <input
                                  id={`mat-meta-${modulo.id}`}
                                  type="text"
                                  value={matMeta}
                                  onChange={(e) => setMatMeta(e.target.value)}
                                  placeholder={matTipo === 'video' ? '12 min' : '1.2 MB'}
                                  className="aw-input w-full px-2.5 py-1.5 text-xs"
                                />
                              </div>
                            </>
                          )}
                        </div>

                        {matTipo !== 'tarea' && (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label htmlFor={`mat-url-${modulo.id}`} className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                                URL {matTipo === 'lectura' ? '(opcional)' : ''}
                              </label>
                              <input
                                id={`mat-url-${modulo.id}`}
                                type="url"
                                value={matUrl}
                                onChange={(e) => setMatUrl(e.target.value)}
                                placeholder="https://..."
                                className="aw-input w-full px-2.5 py-1.5 text-xs"
                              />
                            </div>
                            <div>
                              <label htmlFor={`mat-texto-${modulo.id}`} className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                                Texto o resumen {matTipo === 'lectura' ? '(contenido)' : '(opcional)'}
                              </label>
                              <input
                                id={`mat-texto-${modulo.id}`}
                                type="text"
                                value={matTexto}
                                onChange={(e) => setMatTexto(e.target.value)}
                                placeholder="Contenido o notas para los estudiantes"
                                className="aw-input w-full px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          </div>
                        )}

                        {errorMaterial && (
                          <p className="text-xs font-medium" style={{ color: 'var(--status-risk-text)' }}>
                            {errorMaterial}
                          </p>
                        )}

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setAgregandoMaterialEn(null)}
                            className="aw-btn-ghost px-2.5 py-1 text-xs"
                          >
                            Cancelar
                          </button>
                          <button type="submit" className="aw-btn-primary px-3 py-1 text-xs">
                            Agregar material
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Panel lector sobrio al abrir un material */}
      {materialAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label={materialAbierto.titulo}
          onClick={() => setMaterialAbierto(null)}
        >
          <div
            className="aw-panel w-full max-w-lg p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b aw-divider">
              <div>
                <div className="text-xs font-medium" style={{ color: 'var(--brand-primary-text)' }}>
                  {ETIQUETA_MATERIAL[materialAbierto.tipo]} · {materialAbierto.meta} ·{' '}
                  {formatearFechaCorta(materialAbierto.fechaPublicacion)}
                </div>
                <h3 className="mt-1 text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {materialAbierto.titulo}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMaterialAbierto(null)}
                aria-label="Cerrar recurso"
                className="p-1 rounded hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            {materialAbierto.contenidoTexto && (
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {materialAbierto.contenidoTexto}
              </p>
            )}

            {materialAbierto.url && (
              <div className="pt-1">
                <a
                  href={materialAbierto.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="aw-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                >
                  <span>Abrir recurso externo</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </a>
                <p className="mt-2 truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                  {materialAbierto.url}
                </p>
              </div>
            )}

            {!materialAbierto.contenidoTexto && !materialAbierto.url && (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Material disponible en el repositorio del curso.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
