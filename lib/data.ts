import { claveEntrega, claveMaterialVisto } from './notas';
import type {
  Actividad,
  ActividadBase,
  Anuncio,
  Curso,
  EntregaEstudiante,
  EstadoAulaWeb,
  EstudianteLista,
  EstudiantePerfil,
  ModuloCurso,
  ProfesorPerfil,
  UnidadId,
} from './types';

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

export const PROFESOR_ACTUAL: ProfesorPerfil = {
  id: 'doc-2026-008',
  nombreCompleto: 'Ing. Daniel Josué Pineda',
  tituloCorto: 'Ing. Daniel Pineda',
  codigoDocente: 'DOC-MAT-08',
  correo: 'dpineda@montesion.edu.gt',
  departamento: 'Ciencias Exactas y Coordinación de 5to. Bachillerato',
  colegio: 'Colegio Cristiano Monte Sion',
  cicloLectivo: 2026,
  jornada: 'Matutina (07:00 – 14:00 h)',
  oficina: 'Sala de Catedráticos · Nivel 2',
  horarioAtencion: 'Martes y Jueves · 13:00 – 14:00 h',
};

export const ESTUDIANTES_SECCION: EstudianteLista[] = [
  {
    id: 'est-2026-041',
    nombreCompleto: 'Camila Sofía Estrada Morales',
    carnet: '2026-5B-041',
    correo: 'cestrada@montesion.edu.gt',
  },
  {
    id: 'est-2026-042',
    nombreCompleto: 'José Andrés Barrios Castillo',
    carnet: '2026-5B-042',
    correo: 'jbarrios@montesion.edu.gt',
  },
  {
    id: 'est-2026-043',
    nombreCompleto: 'Valeria Isabel Morales López',
    carnet: '2026-5B-043',
    correo: 'vmorales@montesion.edu.gt',
  },
  {
    id: 'est-2026-044',
    nombreCompleto: 'Diego Alejandro Chavarría Pérez',
    carnet: '2026-5B-044',
    correo: 'dchavarria@montesion.edu.gt',
  },
  {
    id: 'est-2026-045',
    nombreCompleto: 'Sofía Raquel Méndez Sandoval',
    carnet: '2026-5B-045',
    correo: 'smendez@montesion.edu.gt',
  },
  {
    id: 'est-2026-046',
    nombreCompleto: 'Mateo Sebastián Herrera Gómez',
    carnet: '2026-5B-046',
    correo: 'mherrera@montesion.edu.gt',
  },
];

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
    tono: 'forest',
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
    tono: 'bronze',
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
    tono: 'pine',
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
    tono: 'olive',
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
    tono: 'emerald',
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
  // MAT-501: U1 = 84, U2 = 88, U3 en curso (43/50 evaluados)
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

  // FIS-502: U1 = 52, U2 = 56 -> promedio 54 (En riesgo, faltan 6 pts)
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

  // LIT-503: U1 = 91, U2 = 89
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

  // BIB-504: U1 = 95, U2 = 93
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

  // INF-505: U1 = 87, U2 = 92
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
      laboratorio: 'Práctica de pruebas unitarias',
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

export const MODULOS_INICIALES: ModuloCurso[] = [
  // --- MAT-501 ---
  {
    id: 'mod-mat-1',
    cursoId: 'mat-501',
    unidad: 3,
    titulo: 'Unidad 3 · Semana 1: Medidas de tendencia central y dispersión',
    resumen: 'Media aritmética, mediana, desviación estándar e interpretación de distribuciones reales.',
    orden: 1,
    oculto: false,
    materiales: [
      {
        id: 'm-mat-101',
        tipo: 'pdf',
        titulo: 'Guía de clase: Varianza y desviación estándar',
        fechaPublicacion: '2026-06-15',
        meta: '1.4 MB',
        url: 'https://montesion.edu.gt/recursos/mat501-guia-dispersion.pdf',
        contenidoTexto:
          'Resumen de fórmulas para datos agrupados y no agrupados, propiedades de la desviación estándar y tres ejercicios resueltos paso a paso con datos censales de Guatemala.',
      },
      {
        id: 'm-mat-102',
        tipo: 'video',
        titulo: 'Video: Interpretación gráfica de la dispersión en muestras',
        fechaPublicacion: '2026-06-16',
        meta: '14 min · YouTube',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        contenidoTexto:
          'Clase grabada con ejemplos visuales de diagramas de caja y comparación de dos secciones con igual promedio pero distinta variabilidad.',
      },
      {
        id: 'm-mat-103',
        tipo: 'tarea',
        titulo: 'Serie de estadística y medidas de dispersión',
        fechaPublicacion: '2026-06-16',
        meta: '30 pts · Entrega 22 jun',
        actividadId: 'mat-501-u3-tar',
      },
    ],
  },
  {
    id: 'mod-mat-2',
    cursoId: 'mat-501',
    unidad: 3,
    titulo: 'Unidad 3 · Semana 2: Derivadas y razón de cambio aplicada',
    resumen: 'Repaso de reglas de derivación y aplicación a modelos de tasas y encuestas escolares.',
    orden: 2,
    oculto: false,
    materiales: [
      {
        id: 'm-mat-201',
        tipo: 'lectura',
        titulo: 'Lectura base: Del promedio muestral a la tasa instantánea',
        fechaPublicacion: '2026-06-22',
        meta: '8 min',
        contenidoTexto:
          'Cuando analizamos una serie de mediciones en el tiempo, el cambio promedio entre dos instantes coincide con la pendiente de la recta secante. Al reducir el intervalo de observación, obtenemos la derivada como razón de cambio instantánea. Revise los casos de crecimiento poblacional y consumo eléctrico antes de la práctica.',
      },
      {
        id: 'm-mat-202',
        tipo: 'enlace',
        titulo: 'Simulador interactivo GeoGebra: Tangentes y pendientes',
        fechaPublicacion: '2026-06-23',
        meta: 'Recurso externo',
        url: 'https://www.geogebra.org/graphing',
      },
      {
        id: 'm-mat-203',
        tipo: 'tarea',
        titulo: 'Informe estadístico comunitario',
        fechaPublicacion: '2026-06-24',
        meta: '20 pts · Entrega 15 jul',
        actividadId: 'mat-501-u3-pro',
      },
    ],
  },
  {
    id: 'mod-mat-3',
    cursoId: 'mat-501',
    unidad: 3,
    titulo: 'Unidad 3 · Semana 4: Banco de repaso previo al examen',
    resumen: 'Ejercicios integradores y clave de soluciones en preparación para el cierre de unidad.',
    orden: 3,
    oculto: true,
    materiales: [
      {
        id: 'm-mat-301',
        tipo: 'pdf',
        titulo: 'Temario preliminar de Evaluación Bimestral III',
        fechaPublicacion: '2026-06-28',
        meta: '640 KB',
        contenidoTexto:
          'Borrador docente con distribución de preguntas: 40% dispersión, 30% tablas de frecuencias, 30% interpretación aplicada.',
      },
    ],
  },

  // --- FIS-502 ---
  {
    id: 'mod-fis-1',
    cursoId: 'fis-502',
    unidad: 3,
    titulo: 'Unidad 3 · Semana 1: Ondas mecánicas y sonido',
    resumen: 'Frecuencia, periodo, longitud de onda y velocidad de propagación en distintos medios.',
    orden: 1,
    oculto: false,
    materiales: [
      {
        id: 'm-fis-101',
        tipo: 'pdf',
        titulo: 'Formulario de ondas, frecuencia y efecto Doppler',
        fechaPublicacion: '2026-06-17',
        meta: '920 KB',
        contenidoTexto:
          'Incluye las ecuaciones fundamentales v = λ · f, relación periodo-frecuencia T = 1/f, nivel de intensidad sonora en decibeles y ejercicios propuestos.',
      },
      {
        id: 'm-fis-102',
        tipo: 'video',
        titulo: 'Demostración experimental: Ondas estacionarias en cuerdas',
        fechaPublicacion: '2026-06-18',
        meta: '11 min · YouTube',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      },
      {
        id: 'm-fis-103',
        tipo: 'tarea',
        titulo: 'Guía de ondas sonoras y frecuencia',
        fechaPublicacion: '2026-06-18',
        meta: '30 pts · Entrega 25 jun',
        actividadId: 'fis-502-u3-tar',
      },
    ],
  },
  {
    id: 'mod-fis-2',
    cursoId: 'fis-502',
    unidad: 3,
    titulo: 'Unidad 3 · Semana 2: Reflexión y refracción de la luz',
    resumen: 'Ley de Snell, índices de refracción y trazado de rayos en prismas y lentes delgadas.',
    orden: 2,
    oculto: false,
    materiales: [
      {
        id: 'm-fis-201',
        tipo: 'lectura',
        titulo: 'Guía de laboratorio: Medición del ángulo de refracción',
        fechaPublicacion: '2026-06-24',
        meta: '6 min',
        contenidoTexto:
          'Procedimiento para medir ángulos de incidencia y refracción usando un prisma acrílico, transportador y haz láser de baja potencia. Llevar bata y cuaderno de laboratorio.',
      },
      {
        id: 'm-fis-202',
        tipo: 'tarea',
        titulo: 'Práctica de refracción con prismas',
        fechaPublicacion: '2026-06-24',
        meta: '20 pts · Entrega 06 jul',
        actividadId: 'fis-502-u3-lab',
      },
    ],
  },
  {
    id: 'mod-fis-3',
    cursoId: 'fis-502',
    unidad: 3,
    titulo: 'Unidad 3 · Semana 3: Clínica de recuperación de circuitos',
    resumen: 'Material complementario para estudiantes que requieren reforzar la Unidad II.',
    orden: 3,
    oculto: true,
    materiales: [
      {
        id: 'm-fis-301',
        tipo: 'pdf',
        titulo: 'Ejercicios resueltos: Ley de Ohm y mallas básicas',
        fechaPublicacion: '2026-06-29',
        meta: '1.1 MB',
      },
    ],
  },

  // --- LIT-503 ---
  {
    id: 'mod-lit-1',
    cursoId: 'lit-503',
    unidad: 3,
    titulo: 'Unidad 3 · Semana 1: Construcción del marco teórico',
    resumen: 'Selección de fuentes académicas confiables, fichas textuales y citación APA 7a. edición.',
    orden: 1,
    oculto: false,
    materiales: [
      {
        id: 'm-lit-101',
        tipo: 'pdf',
        titulo: 'Manual breve de citación APA 7a. edición',
        fechaPublicacion: '2026-06-15',
        meta: '780 KB',
        contenidoTexto:
          'Guía práctica para citas narrativas, citas parentéticas, parafraseo responsable y lista de referencias en monografías de bachillerato.',
      },
      {
        id: 'm-lit-102',
        tipo: 'tarea',
        titulo: 'Fichas bibliográficas del marco teórico',
        fechaPublicacion: '2026-06-16',
        meta: '30 pts · Entrega 29 jun',
        actividadId: 'lit-503-u3-tar',
      },
    ],
  },

  // --- BIB-504 ---
  {
    id: 'mod-bib-1',
    cursoId: 'bib-504',
    unidad: 2,
    titulo: 'Unidad 2 · Vocación, integridad y servicio comunitario',
    resumen: 'Lecturas bíblicas y análisis de liderazgo servicial aplicado al entorno escolar y ciudadano.',
    orden: 1,
    oculto: false,
    materiales: [
      {
        id: 'm-bib-101',
        tipo: 'lectura',
        titulo: 'Lectura guiada: Mayordomía y responsabilidad social',
        fechaPublicacion: '2026-05-02',
        meta: '10 min',
        contenidoTexto:
          'Reflexión basada en Proverbios 3 y Filipenses 2 sobre el servicio desinteresado, la ética en el trabajo cotidiano y el compromiso con la comunidad local.',
      },
      {
        id: 'm-bib-102',
        tipo: 'pdf',
        titulo: 'Lineamientos para la brigada solidaria en Sacatepéquez',
        fechaPublicacion: '2026-06-12',
        meta: '540 KB',
      },
    ],
  },

  // --- INF-505 ---
  {
    id: 'mod-inf-1',
    cursoId: 'inf-505',
    unidad: 3,
    titulo: 'Unidad 3 · Semana 1: Contratos JSON y arquitectura REST',
    resumen: 'Diseño de recursos, códigos de estado HTTP, tipado estricto y pruebas de funciones puras.',
    orden: 1,
    oculto: false,
    materiales: [
      {
        id: 'm-inf-101',
        tipo: 'enlace',
        titulo: 'Documentación MDN: Métodos y códigos de estado HTTP',
        fechaPublicacion: '2026-06-16',
        meta: 'Referencia web',
        url: 'https://developer.mozilla.org/es/docs/Web/HTTP/Status',
      },
      {
        id: 'm-inf-102',
        tipo: 'video',
        titulo: 'Taller práctico: Pruebas unitarias en TypeScript',
        fechaPublicacion: '2026-06-17',
        meta: '18 min · YouTube',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      },
      {
        id: 'm-inf-103',
        tipo: 'tarea',
        titulo: 'Diseño de API REST y contratos JSON',
        fechaPublicacion: '2026-06-18',
        meta: '30 pts · Entrega 27 jun',
        actividadId: 'inf-505-u3-tar',
      },
    ],
  },
];

export const ANUNCIOS_INICIALES: Anuncio[] = [
  {
    id: 'anu-01',
    cursoId: null,
    autor: 'Dirección Académica',
    cargo: 'Colegio Cristiano Monte Sion',
    titulo: 'Inicio de la Unidad III y jornada devocional de apertura',
    contenido:
      'El lunes iniciamos formalmente la Unidad III con el devocional general a las 07:15 h en el auditorio principal. Revisen sus fechas de entrega en cada curso.',
    fecha: '2026-06-18',
    destacado: true,
  },
  {
    id: 'anu-02',
    cursoId: 'fis-502',
    autor: 'Lic. Samuel Andrés Juárez',
    cargo: 'Catedrático de Física Fundamental',
    titulo: 'Clínica de acompañamiento para circuitos y electrostática',
    contenido:
      'Martes y jueves de 13:15 a 14:15 h en el Laboratorio de Ciencias 1 para reforzar procedimientos y preparar las evaluaciones de la Unidad III.',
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
      'La entrega del proyecto de Unidad III debe incluir tablas de frecuencias, desviación estándar y una interpretación breve de los hallazgos obtenidos.',
    fecha: '2026-06-15',
  },
  {
    id: 'anu-04',
    cursoId: 'inf-505',
    autor: 'Inga. Sara Abigail Lemus',
    cargo: 'Catedrática de Tecnología y Programación',
    titulo: 'Repositorio base de la práctica de pruebas unitarias',
    contenido:
      'En el laboratorio de la próxima semana trabajaremos funciones puras en TypeScript sin dependencias externas. Revisen el material del Módulo 1.',
    fecha: '2026-06-14',
  },
  {
    id: 'anu-05',
    cursoId: null,
    autor: 'Coordinación de Pastoral y Servicio',
    cargo: 'Colegio Cristiano Monte Sion',
    titulo: 'Convocatoria a jornada solidaria de fin de mes',
    contenido:
      'Inscripción abierta para las brigadas de lectura y apoyo escolar dirigidas a la escuela aliada en Sacatepéquez.',
    fecha: '2026-06-12',
  },
];

/**
 * Construye el estado inicial completo del aula con datos consistentes para los 6 estudiantes.
 * Camila (est-2026-041) conserva exactamente los punteos y estados de ACTIVIDADES_INICIALES.
 */
export function crearEstadoInicial(): EstadoAulaWeb {
  const actividadesBase: ActividadBase[] = ACTIVIDADES_INICIALES.map(
    ({ id, cursoId, unidad, categoria, titulo, descripcion, fechaEntrega, puntajeMaximo }) => ({
      id,
      cursoId,
      unidad,
      categoria,
      titulo,
      descripcion,
      fechaEntrega,
      puntajeMaximo,
    })
  );

  const entregas: Record<string, EntregaEstudiante> = {};

  // Perfil determinista de desempeño relativo por estudiante compañero (para la hoja del profesor)
  const perfilEstudiante: Record<string, number> = {
    'est-2026-042': 0.86, // José Andrés — buen rendimiento
    'est-2026-043': 0.93, // Valeria Isabel — rendimiento alto
    'est-2026-044': 0.54, // Diego Alejandro — en riesgo en varios cursos (< 60)
    'est-2026-045': 0.78, // Sofía Raquel — rendimiento medio-alto
    'est-2026-046': 0.68, // Mateo Sebastián — rendimiento medio
  };

  for (const act of ACTIVIDADES_INICIALES) {
    // 1. Camila (estudiante principal)
    entregas[claveEntrega(act.id, ESTUDIANTE_ACTUAL.id)] = {
      actividadId: act.id,
      estudianteId: ESTUDIANTE_ACTUAL.id,
      estado: act.estado,
      puntosObtenidos: act.puntosObtenidos,
      retroalimentacion: act.retroalimentacion,
      enlaceEntrega:
        act.estado === 'entregada'
          ? `https://docs.montesion.edu.gt/entregas/${act.id}-cestrada`
          : undefined,
      textoEntrega:
        act.estado === 'entregada'
          ? 'Adjunto el informe completo en el enlace institucional con las tablas y conclusiones.'
          : undefined,
      fechaEntregado: act.estado === 'entregada' ? '2026-06-18' : undefined,
    };

    // 2. Compañeros de la sección (5 estudiantes adicionales)
    ESTUDIANTES_SECCION.slice(1).forEach((est, idx) => {
      const factorBase = perfilEstudiante[est.id] ?? 0.75;
      // Pequeña variación determinista según actividad y alumno
      const hash = (act.id.length * 7 + idx * 13 + act.unidad * 5) % 11;
      const variacion = (hash - 5) * 0.015;
      const factor = Math.max(0.38, Math.min(0.98, factorBase + variacion));

      if (act.estado === 'calificada') {
        const puntos = Math.round(act.puntajeMaximo * factor);
        entregas[claveEntrega(act.id, est.id)] = {
          actividadId: act.id,
          estudianteId: est.id,
          estado: 'calificada',
          puntosObtenidos: Math.max(0, Math.min(act.puntajeMaximo, puntos)),
        };
      } else if (
        // Generar algunas entregas reales en cola "Por calificar" para el profesor
        (act.id === 'mat-501-u3-pro' && (est.id === 'est-2026-042' || est.id === 'est-2026-043')) ||
        (act.id === 'fis-502-u3-tar' && est.id === 'est-2026-043') ||
        (act.id === 'inf-505-u3-tar' && est.id === 'est-2026-045') ||
        (act.id === 'lit-503-u3-tar' && est.id === 'est-2026-044')
      ) {
        entregas[claveEntrega(act.id, est.id)] = {
          actividadId: act.id,
          estudianteId: est.id,
          estado: 'entregada',
          puntosObtenidos: null,
          enlaceEntrega: `https://docs.montesion.edu.gt/entregas/${act.id}-${est.carnet.toLowerCase()}`,
          textoEntrega:
            'Entrega completada conforme a las instrucciones del módulo. Quedo atento a observaciones.',
          fechaEntregado: idx % 2 === 0 ? '2026-06-18' : '2026-06-17',
        };
      } else {
        entregas[claveEntrega(act.id, est.id)] = {
          actividadId: act.id,
          estudianteId: est.id,
          estado: 'pendiente',
          puntosObtenidos: null,
        };
      }
    });
  }

  // Algunos materiales ya marcados como vistos por Camila para mostrar progreso real
  const materialesVistos: Record<string, boolean> = {
    [claveMaterialVisto(ESTUDIANTE_ACTUAL.id, 'm-mat-101')]: true,
    [claveMaterialVisto(ESTUDIANTE_ACTUAL.id, 'm-mat-102')]: true,
    [claveMaterialVisto(ESTUDIANTE_ACTUAL.id, 'm-mat-201')]: true,
    [claveMaterialVisto(ESTUDIANTE_ACTUAL.id, 'm-fis-101')]: true,
    [claveMaterialVisto(ESTUDIANTE_ACTUAL.id, 'm-lit-101')]: true,
    [claveMaterialVisto(ESTUDIANTE_ACTUAL.id, 'm-inf-101')]: true,
  };

  return {
    version: 2,
    cursos: CURSOS_INICIALES,
    estudiantes: ESTUDIANTES_SECCION,
    actividadesBase,
    entregas,
    modulos: MODULOS_INICIALES,
    materialesVistos,
    anuncios: ANUNCIOS_INICIALES,
  };
}
