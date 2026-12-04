export type UnidadId = 1 | 2 | 3 | 4;

export type RolUsuario = 'estudiante' | 'profesor';

export type CategoriaActividad = 'tarea' | 'laboratorio' | 'proyecto' | 'examen';

export type EstadoActividad = 'pendiente' | 'entregada' | 'calificada';

export type SeccionEstudiante = 'inicio' | 'cursos' | 'tareas' | 'notas' | 'anuncios' | 'perfil';
export type SeccionProfesor = 'inicio' | 'cursos' | 'por-calificar' | 'anuncios' | 'perfil';
export type SeccionNav = SeccionEstudiante | SeccionProfesor;

export type TabCurso = 'modulos' | 'tareas' | 'notas' | 'anuncios';

export type TipoMaterial = 'pdf' | 'enlace' | 'video' | 'lectura' | 'tarea';

export type TonoCurso = 'forest' | 'pine' | 'olive' | 'bronze' | 'emerald';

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

export interface ProfesorPerfil {
  id: string;
  nombreCompleto: string;
  tituloCorto: string;
  codigoDocente: string;
  correo: string;
  departamento: string;
  colegio: string;
  cicloLectivo: number;
  jornada: string;
  oficina: string;
  horarioAtencion: string;
}

export interface EstudianteLista {
  id: string;
  nombreCompleto: string;
  carnet: string;
  correo: string;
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
  tono: TonoCurso;
}

export interface MaterialModulo {
  id: string;
  tipo: TipoMaterial;
  titulo: string;
  fechaPublicacion: string; // YYYY-MM-DD
  meta: string; // Ej: "1.4 MB", "12 min", "Lectura · 6 min"
  url?: string;
  contenidoTexto?: string;
  actividadId?: string; // Cuando tipo === 'tarea'
}

export interface ModuloCurso {
  id: string;
  cursoId: string;
  unidad: UnidadId;
  titulo: string; // Ej: "Unidad 3 · Semana 2: Derivadas"
  resumen: string;
  orden: number;
  oculto: boolean;
  materiales: MaterialModulo[];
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
  enlaceEntrega?: string;
  textoEntrega?: string;
  fechaEntregado?: string;
}

/**
 * Definición base de actividad de un curso (compartida por todos los estudiantes).
 */
export interface ActividadBase {
  id: string;
  cursoId: string;
  unidad: UnidadId;
  categoria: CategoriaActividad;
  titulo: string;
  descripcion: string;
  fechaEntrega: string; // YYYY-MM-DD
  puntajeMaximo: number;
}

/**
 * Registro de entrega y calificación por alumno y actividad.
 */
export interface EntregaEstudiante {
  actividadId: string;
  estudianteId: string;
  estado: EstadoActividad;
  puntosObtenidos: number | null;
  enlaceEntrega?: string;
  textoEntrega?: string;
  fechaEntregado?: string;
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

export interface FilaCuadroEstudiante {
  estudiante: EstudianteLista;
  resumenCurso: ResumenCurso;
  unidadActual: ResultadoUnidad;
}

export interface ElementoPorCalificar {
  entrega: EntregaEstudiante;
  actividad: ActividadBase;
  curso: Curso;
  estudiante: EstudianteLista;
}

export interface EstadoAulaWeb {
  version: number;
  cursos: Curso[];
  estudiantes: EstudianteLista[];
  actividadesBase: ActividadBase[];
  entregas: Record<string, EntregaEstudiante>; // clave: `${actividadId}::${estudianteId}`
  modulos: ModuloCurso[];
  materialesVistos: Record<string, boolean>; // clave: `${estudianteId}::${materialId}`
  anuncios: Anuncio[];
}
