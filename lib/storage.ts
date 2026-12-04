import { crearEstadoInicial } from './data';
import type { EstadoAulaWeb, RolUsuario } from './types';

export const STORAGE_KEY_ESTADO = 'kairos-estado-v3';
export const STORAGE_KEY_ROL = 'kairos-rol';

export function cargarRolGuardado(): RolUsuario {
  if (typeof window === 'undefined') return 'estudiante';
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY_ROL) ??
      window.localStorage.getItem('aula-web-rol');
    return raw === 'profesor' ? 'profesor' : 'estudiante';
  } catch {
    return 'estudiante';
  }
}

export function guardarRol(rol: RolUsuario): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_ROL, rol);
  } catch {
    // Modo privado o almacenamiento no disponible
  }
}

export function cargarEstadoAula(): EstadoAulaWeb {
  if (typeof window === 'undefined') return crearEstadoInicial();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_ESTADO);
    if (!raw) return crearEstadoInicial();
    const parsed = JSON.parse(raw) as Partial<EstadoAulaWeb>;
    if (
      parsed &&
      parsed.version === 3 &&
      Array.isArray(parsed.cursos) &&
      Array.isArray(parsed.estudiantes) &&
      Array.isArray(parsed.actividadesBase) &&
      Array.isArray(parsed.modulos) &&
      Array.isArray(parsed.anuncios) &&
      parsed.entregas &&
      typeof parsed.entregas === 'object'
    ) {
      return {
        version: 3,
        cursos: parsed.cursos,
        estudiantes: parsed.estudiantes,
        actividadesBase: parsed.actividadesBase,
        entregas: parsed.entregas,
        modulos: parsed.modulos,
        materialesVistos: parsed.materialesVistos ?? {},
        anuncios: parsed.anuncios,
      };
    }
    return crearEstadoInicial();
  } catch {
    return crearEstadoInicial();
  }
}

export function guardarEstadoAula(estado: EstadoAulaWeb): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_ESTADO, JSON.stringify(estado));
  } catch {
    // Silencioso si se excede cuota
  }
}

export function restablecerEstadoAula(): EstadoAulaWeb {
  const inicial = crearEstadoInicial();
  guardarEstadoAula(inicial);
  return inicial;
}
