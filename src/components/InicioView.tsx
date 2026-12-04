import { ChevronRight } from 'lucide-react';
import {
  agruparAgendaProximasSemanas,
  hoyIsoLocal,
  type GrupoDiaAgenda,
} from '../../lib/agenda';
import { COLEGIO, PLATAFORMA } from '../../lib/colegio';
import { claveEntrega } from '../../lib/notas';
import type {
  Actividad,
  ActividadBase,
  Curso,
  EntregaEstudiante,
  EstudianteLista,
  EstudiantePerfil,
  ProfesorPerfil,
  RolUsuario,
  TabCurso,
} from '../../lib/types';
import { colorTonoCurso, ETIQUETA_ESTADO } from '../utils/format';

interface InicioViewProps {
  rol: RolUsuario;
  estudiante: EstudiantePerfil;
  profesor: ProfesorPerfil;
  cursos: Curso[];
  estudiantes: EstudianteLista[];
  actividadesBase: ActividadBase[];
  entregas: Record<string, EntregaEstudiante>;
  actividadesEstudiante: Actividad[];
  onAbrirCurso: (codigoCurso: string, tab?: TabCurso, actividadId?: string) => void;
}

function etiquetaUrgencia(diffDias: number): string | null {
  if (diffDias === 0) return 'Vence hoy';
  if (diffDias === 1) return 'Vence mañana';
  if (diffDias === 2) return 'En 2 días';
  return null;
}

export function InicioView({
  rol,
  estudiante,
  profesor,
  cursos,
  estudiantes,
  actividadesBase,
  entregas,
  actividadesEstudiante,
  onAbrirCurso,
}: InicioViewProps) {
  const mapaCursos = new Map(cursos.map((c) => [c.id, c]));
  const hoyIso = hoyIsoLocal();

  const agendaEstudiante =
    rol === 'estudiante'
      ? agruparAgendaProximasSemanas(actividadesEstudiante, hoyIso)
      : null;

  const agendaProfesor =
    rol === 'profesor'
      ? agruparAgendaProximasSemanas(actividadesBase, hoyIso)
      : null;

  const totalActividades =
    rol === 'estudiante'
      ? (agendaEstudiante?.totalActividades ?? 0)
      : (agendaProfesor?.totalActividades ?? 0);

  const renderBloqueSemanaEstudiante = (
    tituloSemana: string,
    grupos: GrupoDiaAgenda<Actividad>[]
  ) => {
    if (grupos.length === 0) return null;

    return (
      <div className="space-y-5">
        <h3
          className="text-xs font-semibold pb-1.5 border-b aw-divider"
          style={{ color: 'var(--text-muted)' }}
        >
          {tituloSemana}
        </h3>

        <div className="space-y-6">
          {grupos.map((grupo) => (
            <div key={grupo.fechaIso} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {grupo.etiquetaDia}
                </h4>
                {etiquetaUrgencia(grupo.diffDias) && (
                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--accent-gold-text)' }}
                  >
                    {etiquetaUrgencia(grupo.diffDias)}
                  </span>
                )}
              </div>

              <ul className="divide-y aw-divider border-t border-b aw-divider">
                {grupo.items.map(({ item: act, urgente }) => {
                  const curso = mapaCursos.get(act.cursoId);
                  const resaltarDorado = urgente && act.estado !== 'calificada';

                  return (
                    <li
                      key={act.id}
                      style={{
                        borderLeft: resaltarDorado
                          ? '3px solid var(--accent-gold)'
                          : '3px solid transparent',
                        backgroundColor: 'var(--bg-surface)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          curso && onAbrirCurso(curso.codigo, 'tareas', act.id)
                        }
                        className="flex w-full flex-col gap-2 px-3.5 py-3 text-left transition-colors hover:bg-[var(--bg-subtle)]/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {curso && (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                                <span
                                  className="inline-block h-2.5 w-2.5 rounded-[2px] shrink-0"
                                  style={{ backgroundColor: colorTonoCurso(curso.tono) }}
                                  aria-hidden="true"
                                />
                                <span style={{ color: 'var(--text-secondary)' }}>
                                  {curso.codigo}
                                </span>
                              </span>
                            )}
                            <span
                              className="text-sm font-medium truncate"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {act.titulo}
                            </span>
                          </div>

                          <div
                            className="tabular-nums text-xs"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {curso?.nombre} · Unidad {act.unidad} · {act.puntajeMaximo} pts
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                          <span
                            className="tabular-nums text-xs font-medium whitespace-nowrap"
                            style={{
                              color:
                                act.estado === 'calificada'
                                  ? 'var(--status-ok-text)'
                                  : act.estado === 'entregada'
                                    ? 'var(--status-info-text)'
                                    : resaltarDorado
                                      ? 'var(--accent-gold-text)'
                                      : 'var(--status-warn-text)',
                            }}
                          >
                            {act.estado === 'calificada' && act.puntosObtenidos !== null
                              ? `${act.puntosObtenidos}/${act.puntajeMaximo} · Calificada`
                              : ETIQUETA_ESTADO[act.estado]}
                          </span>
                          <ChevronRight
                            className="h-3.5 w-3.5 shrink-0 opacity-50"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderBloqueSemanaProfesor = (
    tituloSemana: string,
    grupos: GrupoDiaAgenda<ActividadBase>[]
  ) => {
    if (grupos.length === 0) return null;

    return (
      <div className="space-y-5">
        <h3
          className="text-xs font-semibold pb-1.5 border-b aw-divider"
          style={{ color: 'var(--text-muted)' }}
        >
          {tituloSemana}
        </h3>

        <div className="space-y-6">
          {grupos.map((grupo) => (
            <div key={grupo.fechaIso} className="space-y-1.5">
              <h4 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {grupo.etiquetaDia}
              </h4>

              <ul className="divide-y aw-divider border-t border-b aw-divider">
                {grupo.items.map(({ item: act }) => {
                  const curso = mapaCursos.get(act.cursoId);
                  let recibidas = 0;
                  let porCalificarAct = 0;

                  for (const est of estudiantes) {
                    const ent = entregas[claveEntrega(act.id, est.id)];
                    if (ent?.estado === 'entregada') {
                      recibidas++;
                      porCalificarAct++;
                    } else if (ent?.estado === 'calificada') {
                      recibidas++;
                    }
                  }

                  return (
                    <li
                      key={act.id}
                      className="flex flex-col gap-2 px-3.5 py-3 transition-colors hover:bg-[var(--bg-subtle)]/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      style={{ backgroundColor: 'var(--bg-surface)' }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          curso && onAbrirCurso(curso.codigo, 'tareas', act.id)
                        }
                        className="min-w-0 flex-1 space-y-0.5 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {curso && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                              <span
                                className="inline-block h-2.5 w-2.5 rounded-[2px] shrink-0"
                                style={{ backgroundColor: colorTonoCurso(curso.tono) }}
                                aria-hidden="true"
                              />
                              <span style={{ color: 'var(--text-secondary)' }}>
                                {curso.codigo}
                              </span>
                            </span>
                          )}
                          <span
                            className="text-sm font-medium truncate hover:underline"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {act.titulo}
                          </span>
                        </div>

                        <div
                          className="tabular-nums text-xs"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {curso?.nombre} · Unidad {act.unidad} · {act.puntajeMaximo} pts
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                        <span
                          className="tabular-nums text-xs whitespace-nowrap"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {recibidas} de {estudiantes.length} entregadas
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            curso && onAbrirCurso(curso.codigo, 'tareas', act.id)
                          }
                          className="text-xs font-medium hover:underline whitespace-nowrap"
                          style={{
                            color:
                              porCalificarAct > 0
                                ? 'var(--accent-gold-text)'
                                : 'var(--brand-primary-text)',
                          }}
                        >
                          Calificar
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-10">
      {/* Bloque 1: Bienvenida sobria con logo del colegio */}
      <section
        className="rounded-[6px] border aw-divider px-5 py-6 sm:px-8 sm:py-8"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:gap-7 sm:text-left">
          <div
            className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[8px] bg-white p-1.5 sm:h-28 sm:w-28"
            style={{ border: '1px solid var(--border-subtle)' }}
          >
            <img
              src={COLEGIO.logo}
              alt={`Escudo de ${COLEGIO.nombre}`}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <h1
              className="text-2xl font-semibold tracking-tight sm:text-[28px]"
              style={{ color: 'var(--text-primary)' }}
            >
              {PLATAFORMA.bienvenida}
            </h1>
            <p className="text-sm sm:text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              {PLATAFORMA.subtitulo}
            </p>
            <p className="pt-1.5 text-xs sm:text-[13px]" style={{ color: 'var(--text-muted)' }}>
              {rol === 'estudiante' ? (
                <>
                  Hola, {estudiante.nombreCompleto} · {estudiante.grado} {estudiante.seccion} ·{' '}
                  {COLEGIO.nombre}
                </>
              ) : (
                <>
                  Hola, {profesor.nombreCompleto} · {cursos.length} cursos asignados (5to.
                  Bachillerato &quot;A&quot;) · {COLEGIO.nombre}
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Bloque 2: Próximas dos semanas */}
      <section className="space-y-6">
        <div className="pb-2 border-b aw-divider">
          <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            Próximas dos semanas
          </h2>
        </div>

        {totalActividades === 0 ? (
          <p className="py-6 text-sm" style={{ color: 'var(--text-muted)' }}>
            No hay actividades en las próximas dos semanas.
          </p>
        ) : rol === 'estudiante' && agendaEstudiante ? (
          <div className="space-y-8">
            {renderBloqueSemanaEstudiante('Esta semana', agendaEstudiante.estaSemana)}
            {renderBloqueSemanaEstudiante('Próxima semana', agendaEstudiante.proximaSemana)}
          </div>
        ) : agendaProfesor ? (
          <div className="space-y-8">
            {renderBloqueSemanaProfesor('Esta semana', agendaProfesor.estaSemana)}
            {renderBloqueSemanaProfesor('Próxima semana', agendaProfesor.proximaSemana)}
          </div>
        ) : null}
      </section>
    </div>
  );
}
