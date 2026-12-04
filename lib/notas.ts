import type {
  Actividad,
  ActividadBase,
  Curso,
  ElementoPorCalificar,
  EntregaEstudiante,
  EstudianteLista,
  FilaCuadroEstudiante,
  ModuloCurso,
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

export function claveEntrega(actividadId: string, estudianteId: string): string {
  return `${actividadId}::${estudianteId}`;
}

export function claveMaterialVisto(estudianteId: string, materialId: string): string {
  return `${estudianteId}::${materialId}`;
}

export function redondearUno(valor: number): number {
  return Math.round(valor * 10) / 10;
}

export function limitarNumero(valor: number, min: number, max: number): number {
  if (!Number.isFinite(valor)) return min;
  return Math.max(min, Math.min(max, valor));
}

/**
 * Proyecta las actividades base de la plataforma con las entregas y punteos
 * de un estudiante específico, produciendo el arreglo estándar Actividad[].
 */
export function proyectarActividadesEstudiante(
  actividadesBase: readonly ActividadBase[],
  entregas: Readonly<Record<string, EntregaEstudiante>>,
  estudianteId: string
): Actividad[] {
  return actividadesBase.map((base) => {
    const entrega = entregas[claveEntrega(base.id, estudianteId)];
    if (!entrega) {
      return {
        ...base,
        puntosObtenidos: null,
        estado: 'pendiente',
      };
    }
    return {
      ...base,
      puntosObtenidos: entrega.puntosObtenidos,
      estado: entrega.estado,
      retroalimentacion: entrega.retroalimentacion,
      enlaceEntrega: entrega.enlaceEntrega,
      textoEntrega: entrega.textoEntrega,
      fechaEntregado: entrega.fechaEntregado,
    };
  });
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
 * Construye las filas de la hoja de calificaciones de un curso para el profesor,
 * derivando cada total de unidad y promedio exclusivamente desde las funciones puras.
 */
export function calcularCuadroCurso(
  curso: Curso,
  estudiantes: readonly EstudianteLista[],
  actividadesBase: readonly ActividadBase[],
  entregas: Readonly<Record<string, EntregaEstudiante>>,
  unidad: UnidadId
): FilaCuadroEstudiante[] {
  return estudiantes.map((estudiante) => {
    const actividadesEst = proyectarActividadesEstudiante(
      actividadesBase,
      entregas,
      estudiante.id
    );
    const resumenCurso = calcularResumenCurso(curso, actividadesEst);
    return {
      estudiante,
      resumenCurso,
      unidadActual: resumenCurso.unidades[unidad],
    };
  });
}

/**
 * Calcula el promedio general de todos los estudiantes en un curso específico.
 */
export function calcularPromedioSeccionCurso(filas: readonly FilaCuadroEstudiante[]): number {
  const conNotas = filas.filter((f) => f.resumenCurso.unidadesCalificadas.length > 0);
  if (conNotas.length === 0) return 0;
  return redondearUno(
    conNotas.reduce((acc, f) => acc + f.resumenCurso.promedioFinal, 0) / conNotas.length
  );
}

/**
 * Actualiza el punteo de un estudiante en el mapa de entregas de forma inmutable.
 */
export function actualizarPunteoEntrega(
  entregas: Readonly<Record<string, EntregaEstudiante>>,
  actividad: ActividadBase,
  estudianteId: string,
  nuevoPunteo: number | null,
  retroalimentacion?: string
): Record<string, EntregaEstudiante> {
  const key = claveEntrega(actividad.id, estudianteId);
  const previa = entregas[key];

  if (nuevoPunteo === null) {
    const tieneEnvio = Boolean(previa?.enlaceEntrega || previa?.textoEntrega || previa?.fechaEntregado);
    return {
      ...entregas,
      [key]: {
        actividadId: actividad.id,
        estudianteId,
        estado: tieneEnvio ? 'entregada' : 'pendiente',
        puntosObtenidos: null,
        enlaceEntrega: previa?.enlaceEntrega,
        textoEntrega: previa?.textoEntrega,
        fechaEntregado: previa?.fechaEntregado,
        retroalimentacion: retroalimentacion ?? previa?.retroalimentacion,
      },
    };
  }

  const punteoSeguro = redondearUno(limitarNumero(nuevoPunteo, 0, actividad.puntajeMaximo));
  return {
    ...entregas,
    [key]: {
      actividadId: actividad.id,
      estudianteId,
      estado: 'calificada',
      puntosObtenidos: punteoSeguro,
      enlaceEntrega: previa?.enlaceEntrega,
      textoEntrega: previa?.textoEntrega,
      fechaEntregado: previa?.fechaEntregado,
      retroalimentacion:
        retroalimentacion !== undefined ? retroalimentacion : previa?.retroalimentacion,
    },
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
  limite = 6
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

/**
 * Obtiene todas las entregas en estado 'entregada' (pendientes de calificar) de todos los cursos.
 */
export function obtenerEntregasPorCalificar(
  cursos: readonly Curso[],
  estudiantes: readonly EstudianteLista[],
  actividadesBase: readonly ActividadBase[],
  entregas: Readonly<Record<string, EntregaEstudiante>>
): ElementoPorCalificar[] {
  const mapaCursos = new Map(cursos.map((c) => [c.id, c]));
  const mapaEstudiantes = new Map(estudiantes.map((e) => [e.id, e]));
  const mapaActividades = new Map(actividadesBase.map((a) => [a.id, a]));

  const pendientes: ElementoPorCalificar[] = [];
  for (const entrega of Object.values(entregas)) {
    if (entrega.estado !== 'entregada') continue;
    const actividad = mapaActividades.get(entrega.actividadId);
    if (!actividad) continue;
    const curso = mapaCursos.get(actividad.cursoId);
    const estudiante = mapaEstudiantes.get(entrega.estudianteId);
    if (!curso || !estudiante) continue;
    pendientes.push({ entrega, actividad, curso, estudiante });
  }

  return pendientes.sort((a, b) => {
    const fechaA = a.entrega.fechaEntregado ?? a.actividad.fechaEntrega;
    const fechaB = b.entrega.fechaEntregado ?? b.actividad.fechaEntrega;
    return fechaB.localeCompare(fechaA);
  });
}

/**
 * Filtra y ordena los módulos de un curso según el rol (los estudiantes no ven módulos ocultos).
 */
export function obtenerModulosCurso(
  modulos: readonly ModuloCurso[],
  cursoId: string,
  incluirOcultos: boolean
): ModuloCurso[] {
  return modulos
    .filter((m) => m.cursoId === cursoId && (incluirOcultos || !m.oculto))
    .slice()
    .sort((a, b) => a.orden - b.orden);
}

/**
 * Reordena un módulo dentro de su curso subiéndolo (-1) o bajándolo (+1).
 */
export function reordenarModuloCurso(
  modulos: readonly ModuloCurso[],
  cursoId: string,
  moduloId: string,
  direccion: 'subir' | 'bajar'
): ModuloCurso[] {
  const delCurso = modulos
    .filter((m) => m.cursoId === cursoId)
    .slice()
    .sort((a, b) => a.orden - b.orden);

  const idx = delCurso.findIndex((m) => m.id === moduloId);
  if (idx === -1) return [...modulos];

  const destino = direccion === 'subir' ? idx - 1 : idx + 1;
  if (destino < 0 || destino >= delCurso.length) return [...modulos];

  const copia = [...delCurso];
  const [movido] = copia.splice(idx, 1);
  copia.splice(destino, 0, movido);

  const nuevoOrden = new Map<string, number>();
  copia.forEach((m, i) => nuevoOrden.set(m.id, i + 1));

  return modulos.map((m) =>
    m.cursoId === cursoId ? { ...m, orden: nuevoOrden.get(m.id) ?? m.orden } : m
  );
}

/**
 * Calcula el avance de lectura/visualización de un estudiante en un módulo.
 */
export function calcularAvanceModulo(
  modulo: ModuloCurso,
  estudianteId: string,
  materialesVistos: Readonly<Record<string, boolean>>
): { vistos: number; total: number; porcentaje: number } {
  const total = modulo.materiales.length;
  if (total === 0) return { vistos: 0, total: 0, porcentaje: 0 };
  const vistos = modulo.materiales.filter(
    (mat) => Boolean(materialesVistos[claveMaterialVisto(estudianteId, mat.id)])
  ).length;
  return {
    vistos,
    total,
    porcentaje: Math.round((vistos / total) * 100),
  };
}
