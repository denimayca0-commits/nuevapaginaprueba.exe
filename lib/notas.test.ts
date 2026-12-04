import test from 'node:test';
import assert from 'node:assert/strict';
import {
  actualizarPunteoActividad,
  calcularNotaUnidad,
  calcularResumenCurso,
  calcularResumenGeneral,
  NOTA_MINIMA_APROBACION,
} from './notas';
import { ACTIVIDADES_INICIALES, CURSOS_INICIALES } from './data';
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
