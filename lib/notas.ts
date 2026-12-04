import type {
  Actividad,
  Curso,
  ResultadoUnidad,
  ResumenCurso,
  ResumenGeneralEstudiante,
  UnidadId,
} from './types';

export const NOTA_MINIMA_APROBACION = 60;
export const PUNTAJE_MAXIMO_UNIDAD = 100;
export const UNIDADES: readonly UnidadId[] = [1, 2, 3, 4] as const;

export const NOMBRES_UNIDAD: Record<UnidadId, string> = {
  1: 'Unidad I',
  2: 'Unidad II',
  3: 'Unidad III',
  4: 'Unidad IV',
};

export function redondearUno(valor: number): number {
  return Math.round(valor * 10) / 10;
}

export function limitarNumero(valor: number, min: number, max: number): number {
  if (!Number.isFinite(valor)) return min;
  return Math.max(min, Math.min(max, valor));
}

/**
 * Calcula la nota automática de una unidad específica sumando únicamente
 * los puntos obtenidos en las actividades calificadas de dicha unidad.
 */
export function calcularNotaUnidad(
  actividades: readonly Actividad[],
  cursoId: string,
  unidad: UnidadId
): ResultadoUnidad {
  const actividadesUnidad = actividades.filter(
    (act) => act.cursoId === cursoId && act.unidad === unidad
  );

  let sumaObtenida = 0;
  let puntajeMaximoTotal = 0;
  let puntajeEvaluado = 0;
  let tieneCalificaciones = false;

  for (const act of actividadesUnidad) {
    puntajeMaximoTotal += Math.max(0, act.puntajeMaximo);
    if (act.estado === 'calificada' && act.puntosObtenidos !== null) {
      tieneCalificaciones = true;
      puntajeEvaluado += Math.max(0, act.puntajeMaximo);
      sumaObtenida += limitarNumero(act.puntosObtenidos, 0, act.puntajeMaximo);
    }
  }

  const nota = redondearUno(limitarNumero(sumaObtenida, 0, PUNTAJE_MAXIMO_UNIDAD));
  const aprobado = nota >= NOTA_MINIMA_APROBACION;
  const puntosFaltantesParaAprobar = aprobado
    ? 0
    : redondearUno(Math.max(0, NOTA_MINIMA_APROBACION - nota));

  return {
    unidad,
    cursoId,
    nota,
    puntajeMaximoTotal: redondearUno(puntajeMaximoTotal),
    puntajeEvaluado: redondearUno(puntajeEvaluado),
    tieneCalificaciones,
    aprobado,
    puntosFaltantesParaAprobar,
    actividades: actividadesUnidad,
  };
}

/**
 * Calcula el resumen completo de un curso: las 4 unidades, el promedio final
 * (promedio de las unidades calificadas), estado Aprobado / En riesgo, puntos faltantes
 * y porcentaje de avance en actividades.
 */
export function calcularResumenCurso(
  curso: Curso,
  actividades: readonly Actividad[]
): ResumenCurso {
  const unidades = {
    1: calcularNotaUnidad(actividades, curso.id, 1),
    2: calcularNotaUnidad(actividades, curso.id, 2),
    3: calcularNotaUnidad(actividades, curso.id, 3),
    4: calcularNotaUnidad(actividades, curso.id, 4),
  } as Record<UnidadId, ResultadoUnidad>;

  const unidadesCalificadas = UNIDADES.filter((u) => unidades[u].tieneCalificaciones);

  const promedioFinal =
    unidadesCalificadas.length > 0
      ? redondearUno(
          unidadesCalificadas.reduce((acc, u) => acc + unidades[u].nota, 0) /
            unidadesCalificadas.length
        )
      : 0;

  const aprobado = promedioFinal >= NOTA_MINIMA_APROBACION;
  const puntosFaltantesParaAprobar = aprobado
    ? 0
    : redondearUno(Math.max(0, NOTA_MINIMA_APROBACION - promedioFinal));

  const actividadesCurso = actividades.filter((a) => a.cursoId === curso.id);
  const actividadesTotales = actividadesCurso.length;
  const actividadesCompletadas = actividadesCurso.filter(
    (a) => a.estado === 'entregada' || a.estado === 'calificada'
  ).length;
  const progresoPorcentaje =
    actividadesTotales > 0
      ? Math.round((actividadesCompletadas / actividadesTotales) * 100)
      : 0;

  return {
    curso,
    unidades,
    unidadesCalificadas,
    promedioFinal,
    aprobado,
    estado: aprobado ? 'aprobado' : 'en_riesgo',
    puntosFaltantesParaAprobar,
    actividadesTotales,
    actividadesCompletadas,
    progresoPorcentaje,
  };
}

/**
 * Calcula el resumen global del estudiante para Inicio, Mis cursos, Notas y Perfil.
 * Todo valor se deriva dinámicamente de las actividades sin notas manuales.
 */
export function calcularResumenGeneral(
  cursos: readonly Curso[],
  actividades: readonly Actividad[]
): ResumenGeneralEstudiante {
  const resumenPorCurso = cursos.map((curso) => calcularResumenCurso(curso, actividades));

  const cursosConNotas = resumenPorCurso.filter((r) => r.unidadesCalificadas.length > 0);
  const promedioGeneral =
    cursosConNotas.length > 0
      ? redondearUno(
          cursosConNotas.reduce((acc, r) => acc + r.promedioFinal, 0) / cursosConNotas.length
        )
      : 0;

  const cursosAprobados = resumenPorCurso.filter((r) => r.aprobado).length;
  const cursosEnRiesgo = resumenPorCurso.filter((r) => !r.aprobado).length;

  const tareasPendientes = actividades.filter((a) => a.estado === 'pendiente').length;
  const tareasEntregadas = actividades.filter((a) => a.estado === 'entregada').length;
  const tareasCalificadas = actividades.filter((a) => a.estado === 'calificada').length;

  return {
    promedioGeneral,
    cursosTotales: cursos.length,
    cursosAprobados,
    cursosEnRiesgo,
    tareasPendientes,
    tareasEntregadas,
    tareasCalificadas,
    resumenPorCurso,
  };
}

/**
 * Devuelve una nueva lista de actividades con el punteo de una actividad actualizado,
 * validando el rango [0, puntajeMaximo] para recalcular en cascada todas las vistas.
 */
export function actualizarPunteoActividad(
  actividades: readonly Actividad[],
  actividadId: string,
  nuevoPunteo: number | null
): Actividad[] {
  return actividades.map((act) => {
    if (act.id !== actividadId) return act;
    if (nuevoPunteo === null) {
      return { ...act, puntosObtenidos: null, estado: 'entregada' };
    }
    const punteoSeguro = redondearUno(limitarNumero(nuevoPunteo, 0, act.puntajeMaximo));
    return {
      ...act,
      puntosObtenidos: punteoSeguro,
      estado: 'calificada',
    };
  });
}

/**
 * Obtiene las tareas próximas (pendientes o recién entregadas) ordenadas por fecha más cercana.
 */
export function obtenerTareasProximas(
  actividades: readonly Actividad[],
  limite = 5
): Actividad[] {
  return actividades
    .filter((a) => a.estado === 'pendiente' || a.estado === 'entregada')
    .slice()
    .sort((a, b) => {
      if (a.estado !== b.estado) return a.estado === 'pendiente' ? -1 : 1;
      return a.fechaEntrega.localeCompare(b.fechaEntrega);
    })
    .slice(0, limite);
}
