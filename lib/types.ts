export type UnidadId = 1 | 2 | 3 | 4;

export type CategoriaActividad = 'tarea' | 'laboratorio' | 'proyecto' | 'examen';

export type EstadoActividad = 'pendiente' | 'entregada' | 'calificada';

export type SeccionNav = 'inicio' | 'cursos' | 'tareas' | 'notas' | 'anuncios' | 'perfil';

export interface EstudiantePerfil {
  id: string;
  nombreCompleto: string;
  primerNombre: string;
  carnet: string;
  correo: string;
  grado: string;
  seccion: string;
  cicloLectivo: number;
  colegio: string;
  lemaColegio: string;
  versiculoCiclo: string;
  encargado: string;
  telefonoEncargado: string;
  jornada: string;
}

export interface Curso {
  id: string;
  codigo: string;
  nombre: string;
  catedratico: string;
  correoCatedratico: string;
  gradoSeccion: string;
  horarioResumen: string;
  salon: string;
  descripcion: string;
}

export interface Actividad {
  id: string;
  cursoId: string;
  unidad: UnidadId;
  categoria: CategoriaActividad;
  titulo: string;
  descripcion: string;
  fechaEntrega: string; // YYYY-MM-DD
  puntajeMaximo: number;
  puntosObtenidos: number | null;
  estado: EstadoActividad;
  retroalimentacion?: string;
}

export interface Anuncio {
  id: string;
  cursoId: string | null; // null = aviso general del colegio
  autor: string;
  cargo: string;
  titulo: string;
  contenido: string;
  fecha: string; // YYYY-MM-DD
  destacado?: boolean;
}

export interface ResultadoUnidad {
  unidad: UnidadId;
  cursoId: string;
  nota: number;
  puntajeMaximoTotal: number;
  puntajeEvaluado: number;
  tieneCalificaciones: boolean;
  aprobado: boolean;
  puntosFaltantesParaAprobar: number;
  actividades: Actividad[];
}

export interface ResumenCurso {
  curso: Curso;
  unidades: Record<UnidadId, ResultadoUnidad>;
  unidadesCalificadas: UnidadId[];
  promedioFinal: number;
  aprobado: boolean;
  estado: 'aprobado' | 'en_riesgo';
  puntosFaltantesParaAprobar: number;
  actividadesTotales: number;
  actividadesCompletadas: number;
  progresoPorcentaje: number;
}

export interface ResumenGeneralEstudiante {
  promedioGeneral: number;
  cursosTotales: number;
  cursosAprobados: number;
  cursosEnRiesgo: number;
  tareasPendientes: number;
  tareasEntregadas: number;
  tareasCalificadas: number;
  resumenPorCurso: ResumenCurso[];
}
