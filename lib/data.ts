import type { Actividad, Anuncio, Curso, EstudiantePerfil, UnidadId } from './types';

export const ESTUDIANTE_ACTUAL: EstudiantePerfil = {
  id: 'est-2026-041',
  nombreCompleto: 'Camila Sofía Estrada Morales',
  primerNombre: 'Camila',
  carnet: '2026-5B-041',
  correo: 'cestrada@montesion.edu.gt',
  grado: '5to. Bachillerato en Ciencias y Letras',
  seccion: 'Sección "A"',
  cicloLectivo: 2026,
  colegio: 'Colegio Cristiano Monte Sion',
  lemaColegio: 'Sabiduría, Servicio y Excelencia',
  versiculoCiclo: '«El principio de la sabiduría es el temor del Señor» — Proverbios 1:7',
  encargado: 'Ing. David Eduardo Estrada',
  telefonoEncargado: '+502 5542-8190',
  jornada: 'Matutina (07:15 – 13:00 h)',
};

export const CURSOS_INICIALES: Curso[] = [
  {
    id: 'mat-501',
    codigo: 'MAT-501',
    nombre: 'Matemática Aplicada',
    catedratico: 'Ing. Daniel Josué Pineda',
    correoCatedratico: 'dpineda@montesion.edu.gt',
    gradoSeccion: '5to. Bachillerato · Sección "A"',
    horarioResumen: 'Lun, Mié y Vie · 07:15 – 08:55',
    salon: 'Aula B-201',
    descripcion: 'Cálculo diferencial inicial, funciones trascendentes, estadística descriptiva y modelado.',
  },
  {
    id: 'fis-502',
    codigo: 'FIS-502',
    nombre: 'Física Fundamental',
    catedratico: 'Lic. Samuel Andrés Juárez',
    correoCatedratico: 'sjuarez@montesion.edu.gt',
    gradoSeccion: '5to. Bachillerato · Sección "A"',
    horarioResumen: 'Mar y Jue · 08:05 – 09:45',
    salon: 'Laboratorio de Ciencias 1',
    descripcion: 'Electrostática, circuitos de corriente continua, ondas mecánicas y óptica geométrica.',
  },
  {
    id: 'lit-503',
    codigo: 'LIT-503',
    nombre: 'Literatura y Redacción Académica',
    catedratico: 'Licda. Rut Ester Villatoro',
    correoCatedratico: 'rvillatoro@montesion.edu.gt',
    gradoSeccion: '5to. Bachillerato · Sección "A"',
    horarioResumen: 'Lun y Jue · 10:15 – 11:55',
    salon: 'Aula A-104',
    descripcion: 'Ensayo argumentativo, literatura guatemalteca contemporánea y metodología de investigación.',
  },
  {
    id: 'bib-504',
    codigo: 'BIB-504',
    nombre: 'Ética Cristiana y Cosmovisión',
    catedratico: 'Lic. Caleb Fernando Rodas',
    correoCatedratico: 'crodas@montesion.edu.gt',
    gradoSeccion: '5to. Bachillerato · Sección "A"',
    horarioResumen: 'Mar y Vie · 10:15 – 11:05',
    salon: 'Aula A-102',
    descripcion: 'Principios bíblicos aplicados al liderazgo, ciudadanía responsable y servicio comunitario.',
  },
  {
    id: 'inf-505',
    codigo: 'INF-505',
    nombre: 'Tecnología y Programación',
    catedratico: 'Inga. Sara Abigail Lemus',
    correoCatedratico: 'slemus@montesion.edu.gt',
    gradoSeccion: '5to. Bachillerato · Sección "A"',
    horarioResumen: 'Mié y Jue · 11:05 – 12:45',
    salon: 'Laboratorio de Cómputo 2',
    descripcion: 'Estructuras de datos, desarrollo web moderno con TypeScript y bases de datos relacionales.',
  },
];

interface PlantillaUnidad {
  tareas: number | null;
  laboratorio: number | null;
  proyecto: number | null;
  examen: number | null;
  estadoPendiente?: Array<'tarea' | 'laboratorio' | 'proyecto' | 'examen'>;
  estadoEntregada?: Array<'tarea' | 'laboratorio' | 'proyecto' | 'examen'>;
}

/**
 * Construye actividades estructuradas por unidad sumando exactamente 100 pts:
 * Tareas (30) + Laboratorio (20) + Proyecto (20) + Examen (30) = 100 pts.
 */
function generarActividadesUnidad(
  cursoId: string,
  unidad: UnidadId,
  etiquetas: { tarea: string; laboratorio: string; proyecto: string; examen: string },
  fechas: { tarea: string; laboratorio: string; proyecto: string; examen: string },
  datos: PlantillaUnidad
): Actividad[] {
  const resolverEstado = (
    cat: 'tarea' | 'laboratorio' | 'proyecto' | 'examen',
    puntos: number | null
  ): Actividad['estado'] => {
    if (puntos !== null) return 'calificada';
    if (datos.estadoEntregada?.includes(cat)) return 'entregada';
    return 'pendiente';
  };

  return [
    {
      id: `${cursoId}-u${unidad}-tar`,
      cursoId,
      unidad,
      categoria: 'tarea',
      titulo: etiquetas.tarea,
      descripcion: 'Serie de ejercicios y hojas de trabajo correspondientes a la unidad.',
      fechaEntrega: fechas.tarea,
      puntajeMaximo: 30,
      puntosObtenidos: datos.tareas,
      estado: resolverEstado('tarea', datos.tareas),
      retroalimentacion:
        datos.tareas !== null && datos.tareas < 18
          ? 'Reforzar el procedimiento paso a paso y consultar dudas en clase.'
          : datos.tareas !== null
            ? 'Buen desarrollo y orden en los procedimientos.'
            : undefined,
    },
    {
      id: `${cursoId}-u${unidad}-lab`,
      cursoId,
      unidad,
      categoria: 'laboratorio',
      titulo: etiquetas.laboratorio,
      descripcion: 'Práctica guiada con reporte de resultados y análisis.',
      fechaEntrega: fechas.laboratorio,
      puntajeMaximo: 20,
      puntosObtenidos: datos.laboratorio,
      estado: resolverEstado('laboratorio', datos.laboratorio),
      retroalimentacion:
        datos.laboratorio !== null ? 'Informe entregado conforme a la rúbrica.' : undefined,
    },
    {
      id: `${cursoId}-u${unidad}-pro`,
      cursoId,
      unidad,
      categoria: 'proyecto',
      titulo: etiquetas.proyecto,
      descripcion: 'Proyecto integrador de aplicación práctica de los contenidos de la unidad.',
      fechaEntrega: fechas.proyecto,
      puntajeMaximo: 20,
      puntosObtenidos: datos.proyecto,
      estado: resolverEstado('proyecto', datos.proyecto),
      retroalimentacion:
        datos.proyecto !== null ? 'Aplicación clara de los conceptos vistos.' : undefined,
    },
    {
      id: `${cursoId}-u${unidad}-exa`,
      cursoId,
      unidad,
      categoria: 'examen',
      titulo: etiquetas.examen,
      descripcion: 'Evaluación escrita bimestral de cierre de unidad.',
      fechaEntrega: fechas.examen,
      puntajeMaximo: 30,
      puntosObtenidos: datos.examen,
      estado: resolverEstado('examen', datos.examen),
      retroalimentacion:
        datos.examen !== null && datos.examen < 18
          ? 'Se recomienda repasar los temas centrales antes de la siguiente evaluación.'
          : datos.examen !== null
            ? 'Sólido dominio en la evaluación bimestral.'
            : undefined,
    },
  ];
}

export const ACTIVIDADES_INICIALES: Actividad[] = [
  // --- MAT-501 (Aprobado sólido: U1 = 84, U2 = 88, U3 en curso con 50 evaluados) ---
  ...generarActividadesUnidad(
    'mat-501',
    1,
    {
      tarea: 'Hojas de trabajo: Límites y continuidad',
      laboratorio: 'Práctica gráfica con GeoGebra',
      proyecto: 'Modelado de crecimiento poblacional',
      examen: 'Evaluación Bimestral I — Cálculo',
    },
    { tarea: '2026-02-14', laboratorio: '2026-02-21', proyecto: '2026-02-28', examen: '2026-03-11' },
    { tareas: 25, laboratorio: 18, proyecto: 17, examen: 24 }
  ),
  ...generarActividadesUnidad(
    'mat-501',
    2,
    {
      tarea: 'Ejercicios de derivadas algebraicas',
      laboratorio: 'Taller de razón de cambio',
      proyecto: 'Optimización de áreas y volúmenes',
      examen: 'Evaluación Bimestral II — Derivadas',
    },
    { tarea: '2026-04-16', laboratorio: '2026-04-24', proyecto: '2026-05-05', examen: '2026-05-18' },
    { tareas: 27, laboratorio: 19, proyecto: 18, examen: 24 }
  ),
  ...generarActividadesUnidad(
    'mat-501',
    3,
    {
      tarea: 'Serie de estadística y medidas de dispersión',
      laboratorio: 'Análisis de encuestas escolares',
      proyecto: 'Informe estadístico comunitario',
      examen: 'Evaluación Bimestral III — Estadística',
    },
    { tarea: '2026-06-22', laboratorio: '2026-07-02', proyecto: '2026-07-15', examen: '2026-07-28' },
    {
      tareas: 26,
      laboratorio: 17,
      proyecto: null,
      examen: null,
      estadoEntregada: ['proyecto'],
      estadoPendiente: ['examen'],
    }
  ),

  // --- FIS-502 (EN RIESGO: U1 = 52, U2 = 56 -> promedio 54, faltan 6 pts para aprobar!) ---
  ...generarActividadesUnidad(
    'fis-502',
    1,
    {
      tarea: 'Problemas de Ley de Coulomb y campo eléctrico',
      laboratorio: 'Práctica de electrostática y carga inducida',
      proyecto: 'Electroscopio casero documentado',
      examen: 'Evaluación Bimestral I — Electrostática',
    },
    { tarea: '2026-02-17', laboratorio: '2026-02-25', proyecto: '2026-03-04', examen: '2026-03-12' },
    { tareas: 16, laboratorio: 12, proyecto: 10, examen: 14 }
  ),
  ...generarActividadesUnidad(
    'fis-502',
    2,
    {
      tarea: 'Circuitos en serie y paralelo (Ley de Ohm)',
      laboratorio: 'Medición de voltaje y resistencia con multímetro',
      proyecto: 'Maqueta de circuito residencial seguro',
      examen: 'Evaluación Bimestral II — Circuitos CC',
    },
    { tarea: '2026-04-18', laboratorio: '2026-04-27', proyecto: '2026-05-08', examen: '2026-05-20' },
    { tareas: 17, laboratorio: 13, proyecto: 11, examen: 15 }
  ),
  ...generarActividadesUnidad(
    'fis-502',
    3,
    {
      tarea: 'Guía de ondas sonoras y frecuencia',
      laboratorio: 'Práctica de refracción con prismas',
      proyecto: 'Demostración de óptica geométrica',
      examen: 'Evaluación Bimestral III — Ondas y Óptica',
    },
    { tarea: '2026-06-25', laboratorio: '2026-07-06', proyecto: '2026-07-17', examen: '2026-07-29' },
    {
      tareas: null,
      laboratorio: null,
      proyecto: null,
      examen: null,
      estadoPendiente: ['tarea', 'laboratorio', 'proyecto', 'examen'],
    }
  ),

  // --- LIT-503 (Aprobado alto: U1 = 91, U2 = 89) ---
  ...generarActividadesUnidad(
    'lit-503',
    1,
    {
      tarea: 'Controles de lectura: Narrativa guatemalteca',
      laboratorio: 'Taller de citación APA 7a. edición',
      proyecto: 'Ensayo crítico literario',
      examen: 'Evaluación Bimestral I — Literatura',
    },
    { tarea: '2026-02-13', laboratorio: '2026-02-20', proyecto: '2026-03-02', examen: '2026-03-10' },
    { tareas: 28, laboratorio: 19, proyecto: 18, examen: 26 }
  ),
  ...generarActividadesUnidad(
    'lit-503',
    2,
    {
      tarea: 'Análisis retórico de discursos clásicos',
      laboratorio: 'Foro de debate argumentativo',
      proyecto: 'Anteproyecto de seminario escolar',
      examen: 'Evaluación Bimestral II — Redacción',
    },
    { tarea: '2026-04-17', laboratorio: '2026-04-26', proyecto: '2026-05-07', examen: '2026-05-19' },
    { tareas: 27, laboratorio: 18, proyecto: 19, examen: 25 }
  ),
  ...generarActividadesUnidad(
    'lit-503',
    3,
    {
      tarea: 'Fichas bibliográficas del marco teórico',
      laboratorio: 'Revisión de estilo y ortografía',
      proyecto: 'Borrador de monografía académica',
      examen: 'Evaluación Bimestral III — Investigación',
    },
    { tarea: '2026-06-29', laboratorio: '2026-07-08', proyecto: '2026-07-18', examen: '2026-07-30' },
    {
      tareas: null,
      laboratorio: null,
      proyecto: null,
      examen: null,
      estadoEntregada: ['tarea'],
      estadoPendiente: ['laboratorio', 'proyecto', 'examen'],
    }
  ),

  // --- BIB-504 (Aprobado sobresaliente: U1 = 95, U2 = 93) ---
  ...generarActividadesUnidad(
    'bib-504',
    1,
    {
      tarea: 'Diario reflexivo de Proverbios',
      laboratorio: 'Estudio de casos sobre integridad',
      proyecto: 'Jornada de servicio comunitario',
      examen: 'Evaluación Bimestral I — Fundamentos Éticos',
    },
    { tarea: '2026-02-12', laboratorio: '2026-02-22', proyecto: '2026-03-03', examen: '2026-03-09' },
    { tareas: 29, laboratorio: 19, proyecto: 20, examen: 27 }
  ),
  ...generarActividadesUnidad(
    'bib-504',
    2,
    {
      tarea: 'Ensayo sobre vocación y servicio',
      laboratorio: 'Mesa redonda: Liderazgo servicial',
      proyecto: 'Plan de apoyo a escuela rural',
      examen: 'Evaluación Bimestral II — Cosmovisión',
    },
    { tarea: '2026-04-15', laboratorio: '2026-04-25', proyecto: '2026-05-06', examen: '2026-05-17' },
    { tareas: 28, laboratorio: 19, proyecto: 19, examen: 27 }
  ),

  // --- INF-505 (Aprobado: U1 = 87, U2 = 92) ---
  ...generarActividadesUnidad(
    'inf-505',
    1,
    {
      tarea: 'Ejercicios de algoritmos y TypeScript estricto',
      laboratorio: 'Práctica de Git y control de versiones',
      proyecto: 'Aplicación web responsiva accesible',
      examen: 'Evaluación Bimestral I — Lógica y Web',
    },
    { tarea: '2026-02-18', laboratorio: '2026-02-26', proyecto: '2026-03-06', examen: '2026-03-13' },
    { tareas: 26, laboratorio: 18, proyecto: 18, examen: 25 }
  ),
  ...generarActividadesUnidad(
    'inf-505',
    2,
    {
      tarea: 'Modelado entidad-relación y SQL básico',
      laboratorio: 'Práctica de componentes reutilizables en React',
      proyecto: 'Prototipo de biblioteca escolar open source',
      examen: 'Evaluación Bimestral II — React y Datos',
    },
    { tarea: '2026-04-19', laboratorio: '2026-04-28', proyecto: '2026-05-09', examen: '2026-05-21' },
    { tareas: 28, laboratorio: 19, proyecto: 19, examen: 26 }
  ),
  ...generarActividadesUnidad(
    'inf-505',
    3,
    {
      tarea: 'Diseño de API REST y contratos JSON',
      laboratorio: 'Pruebas unitarias con funciones puras',
      proyecto: 'Módulo de reportes estudiantiles',
      examen: 'Evaluación Bimestral III — Arquitectura',
    },
    { tarea: '2026-06-27', laboratorio: '2026-07-09', proyecto: '2026-07-20', examen: '2026-07-31' },
    {
      tareas: null,
      laboratorio: null,
      proyecto: null,
      examen: null,
      estadoPendiente: ['tarea', 'laboratorio', 'proyecto', 'examen'],
    }
  ),
];

export const ANUNCIOS_INICIALES: Anuncio[] = [
  {
    id: 'anu-01',
    cursoId: null,
    autor: 'Dirección Académica',
    cargo: 'Colegio Cristiano Monte Sion',
    titulo: 'Inicio de la Unidad III y jornada devocional de apertura',
    contenido:
      'Estimados estudiantes y padres de familia: el lunes iniciamos formalmente la Unidad III con nuestro devocional general a las 07:15 h en el auditorio principal. Recuerden verificar sus entregas pendientes en cada curso.',
    fecha: '2026-06-18',
    destacado: true,
  },
  {
    id: 'anu-02',
    cursoId: 'fis-502',
    autor: 'Lic. Samuel Andrés Juárez',
    cargo: 'Catedrático de Física Fundamental',
    titulo: 'Clínica de acompañamiento para reforzar circuitos y electrostática',
    contenido:
      'El martes y jueves de 13:15 a 14:15 h estaremos realizando sesiones de repaso en el Laboratorio de Ciencias 1 para quienes deseen fortalecer su zona y prepararse para la Unidad III.',
    fecha: '2026-06-17',
    destacado: true,
  },
  {
    id: 'anu-03',
    cursoId: 'mat-501',
    autor: 'Ing. Daniel Josué Pineda',
    cargo: 'Catedrático de Matemática Aplicada',
    titulo: 'Rúbrica publicada para el informe estadístico comunitario',
    contenido:
      'La entrega del proyecto de Unidad III debe incluir tablas de frecuencias, desviación estándar y una breve interpretación escrita de los hallazgos obtenidos en la muestra.',
    fecha: '2026-06-15',
  },
  {
    id: 'anu-04',
    cursoId: 'inf-505',
    autor: 'Inga. Sara Abigail Lemus',
    cargo: 'Catedrática de Tecnología y Programación',
    titulo: 'Repositorio base de la práctica de pruebas unitarias',
    contenido:
      'Para el laboratorio de la próxima semana trabajaremos funciones puras en TypeScript sin dependencias externas. Pueden repasar los ejemplos vistos en clase.',
    fecha: '2026-06-14',
  },
  {
    id: 'anu-05',
    cursoId: null,
    autor: 'Coordinación de Pastoral y Servicio',
    cargo: 'Colegio Cristiano Monte Sion',
    titulo: 'Convocatoria a jornada solidaria de fin de mes',
    contenido:
      'Invitamos a los estudiantes de 5to. Bachillerato a inscribirse en las brigadas de lectura y apoyo escolar para la escuela aliada en Sacatepéquez.',
    fecha: '2026-06-12',
  },
];
