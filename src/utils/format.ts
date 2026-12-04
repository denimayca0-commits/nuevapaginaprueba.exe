import type { CategoriaActividad, EstadoActividad, TipoMaterial, TonoCurso } from '../../lib/types';

const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function formatearFechaCorta(iso: string): string {
  const partes = iso.split('-');
  if (partes.length !== 3) return iso;
  const mesIdx = Number(partes[1]) - 1;
  const dia = Number(partes[2]);
  if (mesIdx < 0 || mesIdx > 11 || !Number.isFinite(dia)) return iso;
  return `${dia} ${MESES_CORTOS[mesIdx]}`;
}

export function formatearFecha(iso: string): string {
  const partes = iso.split('-');
  if (partes.length !== 3) return iso;
  const mesIdx = Number(partes[1]) - 1;
  const dia = Number(partes[2]);
  if (mesIdx < 0 || mesIdx > 11 || !Number.isFinite(dia)) return iso;
  return `${dia} ${MESES_CORTOS[mesIdx]} ${partes[0]}`;
}

export function fechaHoyIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function colorTonoCurso(tono: TonoCurso): string {
  switch (tono) {
    case 'forest':
      return 'var(--course-tone-forest)';
    case 'pine':
      return 'var(--course-tone-pine)';
    case 'olive':
      return 'var(--course-tone-olive)';
    case 'bronze':
      return 'var(--course-tone-bronze)';
    case 'emerald':
      return 'var(--course-tone-emerald)';
  }
}

export const ETIQUETA_CATEGORIA: Record<CategoriaActividad, string> = {
  tarea: 'Tarea',
  laboratorio: 'Laboratorio',
  proyecto: 'Proyecto',
  examen: 'Examen',
};

export const ETIQUETA_ESTADO: Record<EstadoActividad, string> = {
  pendiente: 'Pendiente',
  entregada: 'Entregada',
  calificada: 'Calificada',
};

export const ETIQUETA_MATERIAL: Record<TipoMaterial, string> = {
  pdf: 'PDF',
  enlace: 'Enlace',
  video: 'Video',
  lectura: 'Lectura',
  tarea: 'Tarea',
};
