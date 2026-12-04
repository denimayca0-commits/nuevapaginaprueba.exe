import { ChevronRight } from 'lucide-react';
import {
  calcularCuadroCurso,
  calcularPromedioSeccionCurso,
  obtenerTareasProximas,
} from '../../lib/notas';
import type {
  Actividad,
  ActividadBase,
  Anuncio,
  Curso,
  ElementoPorCalificar,
  EntregaEstudiante,
  EstudianteLista,
  EstudiantePerfil,
  ProfesorPerfil,
  ResumenGeneralEstudiante,
  RolUsuario,
  SeccionNav,
  TabCurso,
} from '../../lib/types';
import { ETIQUETA_ESTADO, formatearFechaCorta } from '../utils/format';

interface InicioViewProps {
  rol: RolUsuario;
  estudiante: EstudiantePerfil;
  profesor: ProfesorPerfil;
  cursos: Curso[];
  estudiantes: EstudianteLista[];
  actividadesBase: ActividadBase[];
  entregas: Record<string, EntregaEstudiante>;
  actividadesEstudiante: Actividad[];
  anuncios: Anuncio[];
  resumenEstudiante: ResumenGeneralEstudiante;
  porCalificar: ElementoPorCalificar[];
  onNavegarSeccion: (seccion: SeccionNav) => void;
  onAbrirCurso: (codigoCurso: string, tab?: TabCurso) => void;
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
  anuncios,
  resumenEstudiante,
  porCalificar,
  onNavegarSeccion,
  onAbrirCurso,
}: InicioViewProps) {
  const mapaCursos = new Map(cursos.map((c) => [c.id, c]));
  const novedades = anuncios.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 5);

  if (rol === 'profesor') {
    const promediosPorCurso = cursos.map((curso) => {
      const cuadro = calcularCuadroCurso(curso, estudiantes, actividadesBase, entregas, 3);
      const promedio = calcularPromedioSeccionCurso(cuadro);
      const enRiesgo = cuadro.filter((f) => !f.resumenCurso.aprobado).length;
      const pendientesCurso = porCalificar.filter((p) => p.curso.id === curso.id).length;
      return { curso, promedio, enRiesgo, pendientesCurso };
    });

    const totalCasosRiesgo = promediosPorCurso.reduce((acc, c) => acc + c.enRiesgo, 0);

    return (
      <div className="space-y-8">
        {/* Encabezado y resumen en una sola línea */}
        <section className="space-y-2 pb-5 border-b aw-divider">
          <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Buenos días, {profesor.tituloCorto}
          </h1>
          <p className="tabular-nums text-sm" style={{ color: 'var(--text-secondary)' }}>
            {cursos.length} cursos asignados
            <span className="mx-2" style={{ color: 'var(--border-strong)' }} aria-hidden="true">·</span>
            {estudiantes.length} estudiantes en 5to. Bachillerato &quot;A&quot;
            <span className="mx-2" style={{ color: 'var(--border-strong)' }} aria-hidden="true">·</span>
            {porCalificar.length} {porCalificar.length === 1 ? 'entrega por calificar' : 'entregas por calificar'}
          </p>

          {totalCasosRiesgo > 0 && (
            <div
              className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-3 py-1 text-[13px]"
              style={{
                borderLeft: '3px solid var(--status-warn-text)',
                color: 'var(--text-secondary)',
              }}
            >
              <span>
                Seguimiento académico: {totalCasosRiesgo} registros con promedio menor a 60 pts en la sección.
              </span>
              <button
                type="button"
                onClick={() => onAbrirCurso('FIS-502', 'notas')}
                className="font-medium hover:underline whitespace-nowrap"
                style={{ color: 'var(--brand-primary-text)' }}
              >
                Revisar cuadro de notas
              </button>
            </div>
          )}
        </section>

        {/* Dos columnas: Por calificar y Novedades */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between pb-2.5 border-b aw-divider">
              <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                Pendiente por calificar
              </h2>
              <button
                type="button"
                onClick={() => onNavegarSeccion('por-calificar')}
                className="text-xs font-medium hover:underline"
                style={{ color: 'var(--brand-primary-text)' }}
              >
                Ir a Por calificar ({porCalificar.length})
              </button>
            </div>

            {porCalificar.length === 0 ? (
              <p className="py-6 text-sm" style={{ color: 'var(--text-muted)' }}>
                No hay entregas pendientes de revisión.
              </p>
            ) : (
              <ul className="divide-y aw-divider">
                {porCalificar.slice(0, 6).map((item) => (
                  <li
                    key={`${item.actividad.id}-${item.estudiante.id}`}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onNavegarSeccion('por-calificar')}
                        className="block truncate text-left text-sm font-medium hover:underline"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.actividad.titulo}
                      </button>
                      <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                        {item.estudiante.nombreCompleto} · {item.curso.codigo} · U{item.actividad.unidad} ·{' '}
                        {item.actividad.puntajeMaximo} pts
                      </p>
                    </div>
                    <span
                      className="tabular-nums shrink-0 text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {item.entrega.fechaEntregado
                        ? formatearFechaCorta(item.entrega.fechaEntregado)
                        : 'Entregada'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between pb-2.5 border-b aw-divider">
              <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                Novedades de tus cursos
              </h2>
              <button
                type="button"
                onClick={() => onNavegarSeccion('anuncios')}
                className="text-xs font-medium hover:underline"
                style={{ color: 'var(--brand-primary-text)' }}
              >
                Ver anuncios
              </button>
            </div>

            <ul className="divide-y aw-divider">
              {novedades.map((anuncio) => {
                const curso = anuncio.cursoId ? mapaCursos.get(anuncio.cursoId) : null;
                return (
                  <li key={anuncio.id} className="py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-xs font-medium" style={{ color: 'var(--brand-primary-text)' }}>
                        {curso ? `${curso.codigo} · ${curso.nombre}` : 'Colegio'}
                      </span>
                      <span className="tabular-nums shrink-0 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {formatearFechaCorta(anuncio.fecha)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {anuncio.titulo}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {anuncio.contenido}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Resumen compacto de cursos */}
        <section>
          <div className="flex items-baseline justify-between pb-2.5 border-b aw-divider">
            <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              Resumen por curso
            </h2>
            <button
              type="button"
              onClick={() => onNavegarSeccion('cursos')}
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--brand-primary-text)' }}
            >
              Ver todos
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b aw-divider text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  <th className="py-2.5 pr-4 font-medium">Curso</th>
                  <th className="py-2.5 px-3 font-medium">Catedrático</th>
                  <th className="py-2.5 px-3 text-right font-medium">Por calificar</th>
                  <th className="py-2.5 px-3 text-right font-medium">Promedio sección</th>
                  <th className="py-2.5 pl-3 text-right font-medium">En riesgo</th>
                </tr>
              </thead>
              <tbody className="divide-y aw-divider">
                {promediosPorCurso.map(({ curso, promedio, enRiesgo, pendientesCurso }) => (
                  <tr key={curso.id} className="hover:bg-[var(--bg-subtle)]/50 transition-colors">
                    <td className="py-2.5 pr-4">
                      <button
                        type="button"
                        onClick={() => onAbrirCurso(curso.codigo, 'modulos')}
                        className="text-left font-medium hover:underline"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <span className="mr-2 text-xs font-semibold" style={{ color: 'var(--brand-primary-text)' }}>
                          {curso.codigo}
                        </span>
                        {curso.nombre}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {curso.catedratico}
                    </td>
                    <td className="tabular-nums py-2.5 px-3 text-right text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {pendientesCurso}
                    </td>
                    <td className="tabular-nums py-2.5 px-3 text-right font-medium" style={{ color: 'var(--text-primary)' }}>
                      {promedio.toFixed(1)}
                    </td>
                    <td
                      className="tabular-nums py-2.5 pl-3 text-right text-xs font-medium"
                      style={{ color: enRiesgo > 0 ? 'var(--status-risk-text)' : 'var(--text-muted)' }}
                    >
                      {enRiesgo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // --- VISTA ESTUDIANTE ---
  const tareasProximas = obtenerTareasProximas(actividadesEstudiante, 6);
  const cursosEnRiesgoLista = resumenEstudiante.resumenPorCurso.filter((c) => !c.aprobado);

  return (
    <div className="space-y-8">
      {/* Saludo y resumen en una sola línea de texto */}
      <section className="space-y-2 pb-5 border-b aw-divider">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Buenos días, {estudiante.primerNombre}
        </h1>
        <p className="tabular-nums text-sm" style={{ color: 'var(--text-secondary)' }}>
          Promedio{' '}
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            {resumenEstudiante.promedioGeneral.toFixed(1)}
          </span>
          <span className="mx-2" style={{ color: 'var(--border-strong)' }} aria-hidden="true">·</span>
          {resumenEstudiante.cursosAprobados} de {resumenEstudiante.cursosTotales} cursos aprobados
          <span className="mx-2" style={{ color: 'var(--border-strong)' }} aria-hidden="true">·</span>
          {resumenEstudiante.tareasPendientes}{' '}
          {resumenEstudiante.tareasPendientes === 1 ? 'tarea pendiente' : 'tareas pendientes'}
        </p>

        {/* Aviso discreto de curso en riesgo con borde izquierdo de color */}
        {cursosEnRiesgoLista.length > 0 && (
          <div className="pt-2 space-y-1.5">
            {cursosEnRiesgoLista.map((item) => (
              <div
                key={item.curso.id}
                className="flex flex-wrap items-center justify-between gap-2 pl-3 py-1 text-[13px]"
                style={{
                  borderLeft: '3px solid var(--status-risk-text)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span className="tabular-nums">
                  <span className="font-medium" style={{ color: 'var(--status-risk-text)' }}>
                    Curso en riesgo:
                  </span>{' '}
                  {item.curso.nombre} ({item.promedioFinal.toFixed(1)} pts · faltan{' '}
                  {item.puntosFaltantesParaAprobar.toFixed(1)} pts para aprobar)
                </span>
                <button
                  type="button"
                  onClick={() => onAbrirCurso(item.curso.codigo, 'notas')}
                  className="text-xs font-medium hover:underline whitespace-nowrap"
                  style={{ color: 'var(--brand-primary-text)' }}
                >
                  Abrir curso
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Dos columnas principales: Pendiente esta semana + Novedades de tus cursos */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between pb-2.5 border-b aw-divider">
            <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              Pendiente esta semana
            </h2>
            <button
              type="button"
              onClick={() => onNavegarSeccion('tareas')}
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--brand-primary-text)' }}
            >
              Ver todas las tareas
            </button>
          </div>

          {tareasProximas.length === 0 ? (
            <p className="py-6 text-sm" style={{ color: 'var(--text-muted)' }}>
              No tienes entregas pendientes por ahora.
            </p>
          ) : (
            <ul className="divide-y aw-divider">
              {tareasProximas.map((tarea) => {
                const curso = mapaCursos.get(tarea.cursoId);
                return (
                  <li key={tarea.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() =>
                          curso
                            ? onAbrirCurso(curso.codigo, 'tareas')
                            : onNavegarSeccion('tareas')
                        }
                        className="block truncate text-left text-sm font-medium hover:underline"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {tarea.titulo}
                      </button>
                      <p className="tabular-nums mt-0.5 truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                        {curso ? `${curso.codigo} · ${curso.nombre}` : tarea.cursoId} · Unidad{' '}
                        {tarea.unidad} · {tarea.puntajeMaximo} pts
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="tabular-nums text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                        {formatearFechaCorta(tarea.fechaEntrega)}
                      </div>
                      <div
                        className="text-[11px] font-medium"
                        style={{
                          color:
                            tarea.estado === 'entregada'
                              ? 'var(--status-info-text)'
                              : 'var(--status-warn-text)',
                        }}
                      >
                        {ETIQUETA_ESTADO[tarea.estado]}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="flex items-baseline justify-between pb-2.5 border-b aw-divider">
            <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              Novedades de tus cursos
            </h2>
            <button
              type="button"
              onClick={() => onNavegarSeccion('anuncios')}
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--brand-primary-text)' }}
            >
              Ver todos
            </button>
          </div>

          <ul className="divide-y aw-divider">
            {novedades.map((anuncio) => {
              const curso = anuncio.cursoId ? mapaCursos.get(anuncio.cursoId) : null;
              return (
                <li key={anuncio.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-xs font-medium" style={{ color: 'var(--brand-primary-text)' }}>
                      {curso ? `${curso.codigo} · ${curso.nombre}` : 'Colegio'}
                    </span>
                    <span className="tabular-nums shrink-0 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {formatearFechaCorta(anuncio.fecha)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {anuncio.titulo}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {anuncio.contenido}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Tabla compacta de cursos del ciclo */}
      <section>
        <div className="flex items-baseline justify-between pb-2.5 border-b aw-divider">
          <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            Cursos inscritos
          </h2>
          <button
            type="button"
            onClick={() => onNavegarSeccion('cursos')}
            className="text-xs font-medium hover:underline"
            style={{ color: 'var(--brand-primary-text)' }}
          >
            Ir a Mis cursos
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b aw-divider text-xs" style={{ color: 'var(--text-muted)' }}>
                <th className="py-2.5 pr-4 font-medium">Curso</th>
                <th className="py-2.5 px-3 font-medium hidden sm:table-cell">Catedrático</th>
                <th className="py-2.5 px-3 text-right font-medium">Avance</th>
                <th className="py-2.5 px-3 text-right font-medium">Promedio</th>
                <th className="py-2.5 pl-3 text-right font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y aw-divider">
              {resumenEstudiante.resumenPorCurso.map((r) => (
                <tr key={r.curso.id} className="hover:bg-[var(--bg-subtle)]/50 transition-colors">
                  <td className="py-2.5 pr-4">
                    <button
                      type="button"
                      onClick={() => onAbrirCurso(r.curso.codigo, 'modulos')}
                      className="inline-flex items-center gap-1.5 text-left font-medium hover:underline"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <span className="text-xs font-semibold" style={{ color: 'var(--brand-primary-text)' }}>
                        {r.curso.codigo}
                      </span>
                      <span>{r.curso.nombre}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-xs hidden sm:table-cell" style={{ color: 'var(--text-secondary)' }}>
                    {r.curso.catedratico}
                  </td>
                  <td className="tabular-nums py-2.5 px-3 text-right text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {r.actividadesCompletadas}/{r.actividadesTotales}
                  </td>
                  <td
                    className="tabular-nums py-2.5 px-3 text-right font-medium"
                    style={{
                      color: r.aprobado ? 'var(--text-primary)' : 'var(--status-risk-text)',
                    }}
                  >
                    {r.promedioFinal.toFixed(1)}
                  </td>
                  <td className="py-2.5 pl-3 text-right text-xs font-medium whitespace-nowrap">
                    <span
                      style={{
                        color: r.aprobado ? 'var(--status-ok-text)' : 'var(--status-risk-text)',
                      }}
                    >
                      {r.aprobado
                        ? 'Aprobado'
                        : `En riesgo (-${r.puntosFaltantesParaAprobar.toFixed(1)})`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
