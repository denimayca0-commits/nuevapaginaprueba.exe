import {
  calcularCuadroCurso,
  calcularPromedioSeccionCurso,
  obtenerModulosCurso,
} from '../../lib/notas';
import type {
  ActividadBase,
  Curso,
  ElementoPorCalificar,
  EntregaEstudiante,
  EstudianteLista,
  ModuloCurso,
  ResumenCurso,
  RolUsuario,
  TabCurso,
} from '../../lib/types';
import { colorTonoCurso } from '../utils/format';

interface CursosViewProps {
  rol: RolUsuario;
  cursos: Curso[];
  estudiantes: EstudianteLista[];
  actividadesBase: ActividadBase[];
  entregas: Record<string, EntregaEstudiante>;
  modulos: ModuloCurso[];
  resumenPorCurso: ResumenCurso[];
  porCalificar: ElementoPorCalificar[];
  onAbrirCurso: (codigoCurso: string, tab?: TabCurso) => void;
}

export function CursosView({
  rol,
  cursos,
  estudiantes,
  actividadesBase,
  entregas,
  modulos,
  resumenPorCurso,
  porCalificar,
  onAbrirCurso,
}: CursosViewProps) {
  const mapaResumen = new Map(resumenPorCurso.map((r) => [r.curso.id, r]));

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b aw-divider">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Mis cursos
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {rol === 'profesor'
            ? `${cursos.length} cursos activos · 5to. Bachillerato Sección "A"`
            : `${cursos.length} cursos inscritos · 5to. Bachillerato Sección "A"`}
        </p>
      </header>

      {/* Portadas de curso al estilo Canvas / Moodle con franja propia */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cursos.map((curso) => {
          const resumen = mapaResumen.get(curso.id);
          const modulosVisibles = obtenerModulosCurso(modulos, curso.id, rol === 'profesor');
          const modulosOcultos = modulosVisibles.filter((m) => m.oculto).length;
          const pendientesCurso = porCalificar.filter((p) => p.curso.id === curso.id).length;

          const cuadro =
            rol === 'profesor'
              ? calcularCuadroCurso(curso, estudiantes, actividadesBase, entregas, 3)
              : [];
          const promedioSeccion =
            rol === 'profesor' ? calcularPromedioSeccionCurso(cuadro) : 0;

          return (
            <button
              key={curso.id}
              type="button"
              onClick={() => onAbrirCurso(curso.codigo, 'modulos')}
              className="group flex flex-col overflow-hidden text-left transition-colors rounded-[6px] hover:border-[var(--border-strong)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {/* Franja superior de portada con color propio de la paleta institucional */}
              <div
                className="flex h-20 w-full flex-col justify-between px-4 py-3"
                style={{ backgroundColor: colorTonoCurso(curso.tono) }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-white/95">
                    {curso.codigo}
                  </span>
                  <span className="text-[11px] text-white/80">
                    {curso.salon}
                  </span>
                </div>
                <div className="h-0.5 w-8" style={{ backgroundColor: 'var(--accent-gold)' }} />
              </div>

              {/* Cuerpo de la portada */}
              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div>
                  <h2
                    className="text-[15px] font-semibold leading-snug group-hover:underline"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {curso.nombre}
                  </h2>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {curso.catedratico}
                  </p>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {curso.horarioResumen}
                  </p>
                </div>

                {/* Pie sobrio sin botones repetitivos */}
                <div className="pt-3 border-t aw-divider">
                  {rol === 'estudiante' && resumen ? (
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="tabular-nums font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {resumen.promedioFinal.toFixed(1)} pts
                        </span>
                        <span
                          className="font-medium"
                          style={{
                            color: resumen.aprobado
                              ? 'var(--status-ok-text)'
                              : 'var(--status-risk-text)',
                          }}
                        >
                          {resumen.aprobado
                            ? 'Aprobado'
                            : `En riesgo · faltan ${resumen.puntosFaltantesParaAprobar.toFixed(1)}`}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div
                          className="h-1 w-full overflow-hidden rounded-[2px]"
                          style={{ backgroundColor: 'var(--bg-subtle)' }}
                        >
                          <div
                            className="h-full"
                            style={{
                              width: `${resumen.progresoPorcentaje}%`,
                              backgroundColor: colorTonoCurso(curso.tono),
                            }}
                          />
                        </div>
                        <div className="tabular-nums flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          <span>
                            {modulosVisibles.length}{' '}
                            {modulosVisibles.length === 1 ? 'módulo' : 'módulos'}
                          </span>
                          <span>
                            {resumen.actividadesCompletadas}/{resumen.actividadesTotales} entregas
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="tabular-nums flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {estudiantes.length} alumnos · Prom. {promedioSeccion.toFixed(1)}
                      </span>
                      <span
                        className="font-medium"
                        style={{
                          color:
                            pendientesCurso > 0
                              ? 'var(--accent-gold-text)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {pendientesCurso > 0
                          ? `${pendientesCurso} por calificar`
                          : `${modulosVisibles.length} módulos${modulosOcultos > 0 ? ` (${modulosOcultos} oculto)` : ''}`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
