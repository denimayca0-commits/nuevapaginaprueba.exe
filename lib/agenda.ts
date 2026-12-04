const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const MESES_LARGOS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export function parsearFechaLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function formatearIsoLocal(fecha: Date): string {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hoyIsoLocal(): string {
  return formatearIsoLocal(new Date());
}

export function sumarDiasIso(isoBase: string, dias: number): string {
  const fecha = parsearFechaLocal(isoBase);
  fecha.setDate(fecha.getDate() + dias);
  return formatearIsoLocal(fecha);
}

export function diferenciaDiasIso(desdeIso: string, hastaIso: string): number {
  const a = parsearFechaLocal(desdeIso);
  const b = parsearFechaLocal(hastaIso);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function formatearDiaAgenda(iso: string): string {
  const fecha = parsearFechaLocal(iso);
  const diaSemana = DIAS_SEMANA[fecha.getDay()];
  const diaNum = fecha.getDate();
  const mes = MESES_LARGOS[fecha.getMonth()];
  return `${diaSemana} ${diaNum} de ${mes}`;
}

export interface ItemAgenda<T> {
  item: T;
  diffDias: number;
  urgente: boolean; // vence en 2 días o menos (0..2)
}

export interface GrupoDiaAgenda<T> {
  fechaIso: string;
  etiquetaDia: string;
  diffDias: number;
  items: ItemAgenda<T>[];
}

export interface AgendaDosSemanas<T> {
  estaSemana: GrupoDiaAgenda<T>[];
  proximaSemana: GrupoDiaAgenda<T>[];
  totalActividades: number;
}

/**
 * Filtra actividades con fecha dentro de los próximos 14 días (inclusive)
 * y las agrupa en "Esta semana" y "Próxima semana", y dentro de cada bloque por día.
 */
export function agruparAgendaProximasSemanas<T extends { fechaEntrega: string }>(
  items: readonly T[],
  hoyIso: string = hoyIsoLocal()
): AgendaDosSemanas<T> {
  const hoy = parsearFechaLocal(hoyIso);
  const diaSemana = hoy.getDay(); // 0 = Dom, 1 = Lun ... 6 = Sáb
  const diasHastaDomingo = diaSemana === 0 ? 0 : 7 - diaSemana;

  const mapaEsta = new Map<string, GrupoDiaAgenda<T>>();
  const mapaProxima = new Map<string, GrupoDiaAgenda<T>>();
  let totalActividades = 0;

  for (const item of items) {
    const diffDias = diferenciaDiasIso(hoyIso, item.fechaEntrega);
    if (diffDias < 0 || diffDias > 14) continue;

    totalActividades++;
    const destino = diffDias <= diasHastaDomingo ? mapaEsta : mapaProxima;
    let grupo = destino.get(item.fechaEntrega);
    if (!grupo) {
      grupo = {
        fechaIso: item.fechaEntrega,
        etiquetaDia: formatearDiaAgenda(item.fechaEntrega),
        diffDias,
        items: [],
      };
      destino.set(item.fechaEntrega, grupo);
    }
    grupo.items.push({
      item,
      diffDias,
      urgente: diffDias <= 2,
    });
  }

  const ordenarGrupos = (mapa: Map<string, GrupoDiaAgenda<T>>): GrupoDiaAgenda<T>[] =>
    Array.from(mapa.values()).sort((a, b) => a.fechaIso.localeCompare(b.fechaIso));

  return {
    estaSemana: ordenarGrupos(mapaEsta),
    proximaSemana: ordenarGrupos(mapaProxima),
    totalActividades,
  };
}
