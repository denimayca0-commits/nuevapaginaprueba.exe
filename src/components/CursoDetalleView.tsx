import { ArrowLeft } from 'lucide-react';
import type {
  Actividad,
  ActividadBase,
  Anuncio,
  CategoriaActividad,
  Curso,
  EntregaEstudiante,
  EstudianteLista,
  MaterialModulo,
  ModuloCurso,
  ResumenCurso,
  RolUsuario,
  TabCurso,
  UnidadId,
} from '../../lib/types';
import { colorTonoCurso } from '../utils/format';
import { CursoAnunciosTab } from './curso/CursoAnunciosTab';
import { CursoModulosTab } from './curso/CursoModulosTab';
import { CursoNotasTab } from './curso/CursoNotasTab';
import { CursoTareasTab } from './curso/CursoTareasTab';

interface CursoDetalleViewProps {
  curso: Curso;
  tabActiva: TabCurso;
  actividadFocoId?: string;
  onCambiarTab: (tab: TabCurso) => void;
  onVolverCursos: () => void;
  rol: RolUsuario;
  estudianteId: string;
  estudiantes: EstudianteLista[];
  actividadesBase: ActividadBase[];
  actividadesEstudiante: Actividad[];
  entregas: Record<string, EntregaEstudiante>;
  resumenCursoEstudiante: ResumenCurso;
  modulos: ModuloCurso[];
  materialesVistos: Record<string, boolean>;
  anuncios: Anuncio[];
  onToggleVisto: (materialId: string) => void;
  onCrearModulo: (datos: { unidad: UnidadId; titulo: string; resumen: string }) => void;
  onEditarModulo: (moduloId: string, datos: { titulo: string; resumen: string }) => void;
  onReordenarModulo: (moduloId: string, direccion: 'subir' | 'bajar') => void;
  onToggleOcultoModulo: (moduloId: string) => void;
  onEliminarModulo: (moduloId: string) => void;
  onAgregarMaterial: (moduloId: string, material: Omit<MaterialModulo, 'id'>) => void;
  onEliminarMaterial: (moduloId: string, materialId: string) => void;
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
  onPublicarAnuncioCurso: (datos: { titulo: string; contenido: string }) => void;
}

const TABS: Array<{ id: TabCurso; etiqueta: string }> = [
  { id: 'modulos', etiqueta: 'Módulos' },
  { id: 'tareas', etiqueta: 'Tareas' },
  { id: 'notas', etiqueta: 'Notas' },
  { id: 'anuncios', etiqueta: 'Anuncios' },
];

export function CursoDetalleView({
  curso,
  tabActiva,
  actividadFocoId,
  onCambiarTab,
  onVolverCursos,
  rol,
  estudianteId,
  estudiantes,
  actividadesBase,
  actividadesEstudiante,
  entregas,
  resumenCursoEstudiante,
  modulos,
  materialesVistos,
  anuncios,
  onToggleVisto,
  onCrearModulo,
  onEditarModulo,
  onReordenarModulo,
  onToggleOcultoModulo,
  onEliminarModulo,
  onAgregarMaterial,
  onEliminarMaterial,
  onEntregarEstudiante,
  onCrearTarea,
  onCalificarEntrega,
  onPublicarAnuncioCurso,
}: CursoDetalleViewProps) {
  const actividadesCurso = actividadesBase.filter((a) => a.cursoId === curso.id);
  const modulosCurso = modulos
    .filter((m) => m.cursoId === curso.id)
    .slice()
    .sort((a, b) => a.orden - b.orden);

  return (
    <div className="space-y-6">
      {/* Encabezado del curso con franja institucional discreta */}
      <header className="space-y-3">
        <button
          type="button"
          onClick={onVolverCursos}
          className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
          style={{ color: 'var(--text-muted)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          <span>Volver a Mis cursos</span>
        </button>

        <div className="flex items-start gap-3.5">
          <div
            className="mt-1 h-10 w-1.5 shrink-0 rounded-[2px]"
            style={{ backgroundColor: colorTonoCurso(curso.tono) }}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span
                className="text-xs font-semibold tracking-wider"
                style={{ color: 'var(--brand-primary-text)' }}
              >
                {curso.codigo}
              </span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                · {curso.gradoSeccion} · {curso.salon}
              </span>
            </div>
            <h1 className="mt-0.5 text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {curso.nombre}
            </h1>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {curso.catedratico} · {curso.horarioResumen}
            </p>
          </div>
        </div>

        {/* Pestañas: Módulos · Tareas · Notas · Anuncios */}
        <div
          role="tablist"
          aria-label="Secciones del curso"
          className="flex items-center gap-6 overflow-x-auto border-b aw-divider pt-2"
        >
          {TABS.map((tab) => {
            const activa = tab.id === tabActiva;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => onCambiarTab(tab.id)}
                className="relative pb-2.5 text-sm font-medium whitespace-nowrap transition-colors"
                style={{
                  color: activa ? 'var(--text-primary)' : 'var(--text-muted)',
                  borderBottom: activa
                    ? '2px solid var(--brand-primary)'
                    : '2px solid transparent',
                }}
              >
                {tab.etiqueta}
              </button>
            );
          })}
        </div>
      </header>

      {/* Contenido de la pestaña activa */}
      <div>
        {tabActiva === 'modulos' && (
          <CursoModulosTab
            cursoId={curso.id}
            rol={rol}
            estudianteId={estudianteId}
            modulos={modulos}
            actividadesCurso={actividadesCurso}
            materialesVistos={materialesVistos}
            onToggleVisto={onToggleVisto}
            onIrATarea={() => onCambiarTab('tareas')}
            onCrearModulo={onCrearModulo}
            onEditarModulo={onEditarModulo}
            onReordenarModulo={onReordenarModulo}
            onToggleOcultoModulo={onToggleOcultoModulo}
            onEliminarModulo={onEliminarModulo}
            onAgregarMaterial={onAgregarMaterial}
            onEliminarMaterial={onEliminarMaterial}
          />
        )}

        {tabActiva === 'tareas' && (
          <CursoTareasTab
            key={`tareas-${curso.id}-${actividadFocoId ?? ''}`}
            cursoId={curso.id}
            rol={rol}
            estudiantes={estudiantes}
            actividadesBase={actividadesBase}
            actividadesEstudiante={actividadesEstudiante}
            entregas={entregas}
            modulosCurso={modulosCurso}
            actividadInicialId={actividadFocoId}
            onEntregarEstudiante={onEntregarEstudiante}
            onCrearTarea={onCrearTarea}
            onCalificarEntrega={onCalificarEntrega}
          />
        )}

        {tabActiva === 'notas' && (
          <CursoNotasTab
            curso={curso}
            rol={rol}
            estudiantes={estudiantes}
            actividadesBase={actividadesBase}
            entregas={entregas}
            resumenCursoEstudiante={resumenCursoEstudiante}
            onCalificarCelda={(act, estId, pts) => onCalificarEntrega(act, estId, pts)}
          />
        )}

        {tabActiva === 'anuncios' && (
          <CursoAnunciosTab
            curso={curso}
            rol={rol}
            anuncios={anuncios}
            onPublicarAnuncio={onPublicarAnuncioCurso}
          />
        )}
      </div>
    </div>
  );
}
