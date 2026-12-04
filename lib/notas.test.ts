import test from 'node:test';
import assert from 'node:assert/strict';
import {
  actualizarPunteoActividad,
  actualizarPunteoEntrega,
  calcularAvanceModulo,
  calcularCuadroCurso,
  calcularNotaUnidad,
  calcularResumenCurso,
  calcularResumenGeneral,
  claveEntrega,
  claveMaterialVisto,
  NOTA_MINIMA_APROBACION,
  obtenerEntregasPorCalificar,
  obtenerModulosCurso,
  proyectarActividadesEstudiante,
  reordenarModuloCurso,
} from './notas';
import {
  ACTIVIDADES_INICIALES,
  crearEstadoInicial,
  CURSOS_INICIALES,
  ESTUDIANTE_ACTUAL,
} from './data';
import type { Actividad, Curso } from './types';

test('calcularNotaUnidad suma exactamente las actividades calificadas y calcula faltantes', () => {
  const actividades: Actividad[] = [
    {
      id: 'a1',
      cursoId: 'c1',
      unidad: 1,
      categoria: 'tarea',
      titulo: 'Tareas unidad 1',
      descripcion: '',
      fechaEntrega: '2026-02-15',
      puntajeMaximo: 30,
      puntosObtenidos: 18,
      estado: 'calificada',
    },
    {
      id: 'a2',
      cursoId: 'c1',
      unidad: 1,
      categoria: 'laboratorio',
      titulo: 'Laboratorio 1',
      descripcion: '',
      fechaEntrega: '2026-02-20',
      puntajeMaximo: 20,
      puntosObtenidos: 12,
      estado: 'calificada',
    },
    {
      id: 'a3',
      cursoId: 'c1',
      unidad: 1,
      categoria: 'proyecto',
      titulo: 'Proyecto 1',
      descripcion: '',
      fechaEntrega: '2026-02-25',
      puntajeMaximo: 20,
      puntosObtenidos: 10,
      estado: 'calificada',
    },
    {
      id: 'a4',
      cursoId: 'c1',
      unidad: 1,
      categoria: 'examen',
      titulo: 'Examen 1',
      descripcion: '',
      fechaEntrega: '2026-03-05',
      puntajeMaximo: 30,
      puntosObtenidos: 14,
      estado: 'calificada',
    },
  ];

  const r = calcularNotaUnidad(actividades, 'c1', 1);
  assert.equal(r.puntajeMaximoTotal, 100);
  assert.equal(r.nota, 54);
  assert.equal(r.aprobado, false);
  assert.equal(r.puntosFaltantesParaAprobar, 6);
});

test('Al cambiar una actividad se actualizan la unidad, el promedio del curso y el resumen general', () => {
  const curso: Curso = CURSOS_INICIALES[0];
  const baseResumen = calcularResumenCurso(curso, ACTIVIDADES_INICIALES);
  const actCalificada = ACTIVIDADES_INICIALES.find(
    (a) => a.cursoId === curso.id && a.estado === 'calificada'
  );
  assert.ok(actCalificada, 'Debe existir al menos una actividad calificada en el curso');

  const actualizadas = actualizarPunteoActividad(ACTIVIDADES_INICIALES, actCalificada.id, 0);
  const nuevoResumen = calcularResumenCurso(curso, actualizadas);
  const nuevoGeneral = calcularResumenGeneral(CURSOS_INICIALES, actualizadas);

  assert.notEqual(nuevoResumen.promedioFinal, baseResumen.promedioFinal);
  const enGeneral = nuevoGeneral.resumenPorCurso.find((c) => c.curso.id === curso.id);
  assert.equal(enGeneral?.promedioFinal, nuevoResumen.promedioFinal);
});

test('El promedio final solo promedia unidades calificadas y detecta cursos en riesgo (< 60)', () => {
  const general = calcularResumenGeneral(CURSOS_INICIALES, ACTIVIDADES_INICIALES);
  assert.equal(general.cursosTotales, CURSOS_INICIALES.length);
  assert.ok(general.cursosEnRiesgo >= 1, 'Los datos iniciales deben incluir al menos un curso en riesgo');
  assert.ok(general.cursosAprobados >= 1, 'Los datos iniciales deben incluir cursos aprobados');

  for (const r of general.resumenPorCurso) {
    if (r.promedioFinal >= NOTA_MINIMA_APROBACION) {
      assert.equal(r.estado, 'aprobado');
      assert.equal(r.puntosFaltantesParaAprobar, 0);
    } else {
      assert.equal(r.estado, 'en_riesgo');
      assert.ok(r.puntosFaltantesParaAprobar > 0);
    }
  }
});

test('actualizarPunteoActividad limita el puntaje al máximo de la actividad', () => {
  const act = ACTIVIDADES_INICIALES[0];
  const res = actualizarPunteoActividad(ACTIVIDADES_INICIALES, act.id, 999);
  const modificada = res.find((a) => a.id === act.id);
  assert.equal(modificada?.puntosObtenidos, act.puntajeMaximo);
});

test('calcularCuadroCurso sincroniza la calificación del profesor con la vista del estudiante', () => {
  const estado = crearEstadoInicial();
  const cursoFis = estado.cursos.find((c) => c.id === 'fis-502')!;
  const actExamenU1 = estado.actividadesBase.find((a) => a.id === 'fis-502-u1-exa')!;

  const cuadroAntes = calcularCuadroCurso(
    cursoFis,
    estado.estudiantes,
    estado.actividadesBase,
    estado.entregas,
    1
  );
  const camilaAntes = cuadroAntes.find((f) => f.estudiante.id === ESTUDIANTE_ACTUAL.id)!;
  assert.equal(camilaAntes.unidadActual.nota, 52);
  assert.equal(camilaAntes.resumenCurso.aprobado, false);

  // El profesor actualiza el examen de Unidad 1 de Camila a 30/30
  const nuevasEntregas = actualizarPunteoEntrega(
    estado.entregas,
    actExamenU1,
    ESTUDIANTE_ACTUAL.id,
    30
  );

  const actividadesCamila = proyectarActividadesEstudiante(
    estado.actividadesBase,
    nuevasEntregas,
    ESTUDIANTE_ACTUAL.id
  );
  const resumenCamila = calcularResumenCurso(cursoFis, actividadesCamila);
  assert.equal(resumenCamila.unidades[1].nota, 68);
  assert.equal(resumenCamila.promedioFinal, 62);
  assert.equal(resumenCamila.aprobado, true);
});

test('obtenerEntregasPorCalificar lista únicamente entregas en estado entregada y disminuye al calificar', () => {
  const estado = crearEstadoInicial();
  const colaInicial = obtenerEntregasPorCalificar(
    estado.cursos,
    estado.estudiantes,
    estado.actividadesBase,
    estado.entregas
  );
  assert.ok(colaInicial.length >= 4, 'Debe haber entregas pendientes por calificar');

  const primera = colaInicial[0];
  const nuevasEntregas = actualizarPunteoEntrega(
    estado.entregas,
    primera.actividad,
    primera.estudiante.id,
    primera.actividad.puntajeMaximo - 2,
    'Buen trabajo.'
  );
  assert.equal(
    nuevasEntregas[claveEntrega(primera.actividad.id, primera.estudiante.id)].estado,
    'calificada'
  );

  const colaDespues = obtenerEntregasPorCalificar(
    estado.cursos,
    estado.estudiantes,
    estado.actividadesBase,
    nuevasEntregas
  );
  assert.equal(colaDespues.length, colaInicial.length - 1);
});

test('obtenerModulosCurso oculta módulos para estudiante y reordenarModuloCurso intercambia orden', () => {
  const estado = crearEstadoInicial();
  const visiblesEstudiante = obtenerModulosCurso(estado.modulos, 'mat-501', false);
  const todosProfesor = obtenerModulosCurso(estado.modulos, 'mat-501', true);

  assert.ok(todosProfesor.length > visiblesEstudiante.length, 'Debe existir al menos un módulo oculto');
  assert.equal(visiblesEstudiante.some((m) => m.oculto), false);

  const reordenados = reordenarModuloCurso(estado.modulos, 'mat-501', 'mod-mat-2', 'subir');
  const ordenMat = obtenerModulosCurso(reordenados, 'mat-501', true);
  assert.equal(ordenMat[0].id, 'mod-mat-2');
  assert.equal(ordenMat[1].id, 'mod-mat-1');

  const avance = calcularAvanceModulo(ordenMat[1], ESTUDIANTE_ACTUAL.id, {
    [claveMaterialVisto(ESTUDIANTE_ACTUAL.id, 'm-mat-101')]: true,
  });
  assert.equal(avance.vistos, 1);
  assert.equal(avance.total, ordenMat[1].materiales.length);
});

test('agruparAgendaProximasSemanas agrupa los próximos 14 días en Esta semana y Próxima semana por día', async () => {
  const { agruparAgendaProximasSemanas, formatearDiaAgenda } = await import('./agenda');

  // Jueves 3 de diciembre de 2026
  const hoy = '2026-12-03';
  const items = [
    { id: 'pasada', fechaEntrega: '2026-12-01' },
    { id: 'urg1', fechaEntrega: '2026-12-04' }, // Viernes (1 día -> Esta semana, urgente)
    { id: 'urg2', fechaEntrega: '2026-12-05' }, // Sábado (2 días -> Esta semana, urgente)
    { id: 'prox1', fechaEntrega: '2026-12-07' }, // Lunes 7 de diciembre (4 días -> Próxima semana)
    { id: 'prox2', fechaEntrega: '2026-12-15' }, // Martes 15 de diciembre (12 días -> Próxima semana)
    { id: 'lejana', fechaEntrega: '2026-12-22' }, // 19 días -> fuera de rango
  ];

  const agenda = agruparAgendaProximasSemanas(items, hoy);
  assert.equal(agenda.totalActividades, 4);
  assert.equal(agenda.estaSemana.length, 2);
  assert.equal(agenda.estaSemana[0].items[0].urgente, true);
  assert.equal(agenda.estaSemana[1].items[0].urgente, true);
  assert.equal(agenda.proximaSemana.length, 2);
  assert.equal(agenda.proximaSemana[0].etiquetaDia, 'Lunes 7 de diciembre');
  assert.equal(agenda.proximaSemana[0].items[0].urgente, false);
  assert.equal(formatearDiaAgenda('2026-12-07'), 'Lunes 7 de diciembre');

  const vacia = agruparAgendaProximasSemanas([{ id: 'lejana', fechaEntrega: '2027-01-10' }], hoy);
  assert.equal(vacia.totalActividades, 0);
  assert.equal(vacia.estaSemana.length, 0);
  assert.equal(vacia.proximaSemana.length, 0);
});
