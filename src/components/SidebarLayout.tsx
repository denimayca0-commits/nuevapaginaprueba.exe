import { type ReactNode, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckSquare,
  Home,
  Megaphone,
  Menu,
  User,
  X,
} from 'lucide-react';
import type { EstudiantePerfil, SeccionNav } from '../../lib/types';
import { ThemeToggle } from './ThemeToggle';

interface SidebarLayoutProps {
  estudiante: EstudiantePerfil;
  seccionActiva: SeccionNav;
  onCambiarSeccion: (seccion: SeccionNav) => void;
  tareasPendientes: number;
  cursosEnRiesgo: number;
  children: ReactNode;
}

interface NavConfig {
  id: SeccionNav;
  etiqueta: string;
  ruta: string;
  icono: ReactNode;
}

export const SECCIONES_NAV: NavConfig[] = [
  { id: 'inicio', etiqueta: 'Inicio', ruta: '/', icono: <Home className="h-4 w-4" /> },
  { id: 'cursos', etiqueta: 'Mis cursos', ruta: '/cursos', icono: <BookOpen className="h-4 w-4" /> },
  { id: 'tareas', etiqueta: 'Tareas', ruta: '/tareas', icono: <CheckSquare className="h-4 w-4" /> },
  { id: 'notas', etiqueta: 'Notas', ruta: '/notas', icono: <Award className="h-4 w-4" /> },
  { id: 'anuncios', etiqueta: 'Anuncios', ruta: '/anuncios', icono: <Megaphone className="h-4 w-4" /> },
  { id: 'perfil', etiqueta: 'Perfil', ruta: '/perfil', icono: <User className="h-4 w-4" /> },
];

function AulaWebEmblem() {
  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-label="Emblema de Aula Web"
      className="h-9 w-9 shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="9"
        fill="#14533C"
        stroke="#DFB95E"
        strokeWidth="1.8"
      />
      {/* Libro abierto estilizado */}
      <path
        d="M10.5 26.5 V14.5 C13.5 13.5 17 13.8 20 15.8 C23 13.8 26.5 13.5 29.5 14.5 V26.5 C26.5 25.5 23 25.8 20 27.6 C17 25.8 13.5 25.5 10.5 26.5 Z"
        fill="none"
        stroke="#FAF7F0"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <line x1="20" y1="15.8" x2="20" y2="27.2" stroke="#DFB95E" strokeWidth="1.5" />
      <circle cx="20" cy="10.2" r="1.7" fill="#DFB95E" />
    </svg>
  );
}

export function SidebarLayout({
  estudiante,
  seccionActiva,
  onCambiarSeccion,
  tareasPendientes,
  cursosEnRiesgo,
  children,
}: SidebarLayoutProps) {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const actual = SECCIONES_NAV.find((s) => s.id === seccionActiva) ?? SECCIONES_NAV[0];
  const iniciales = estudiante.nombreCompleto
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const contenidoSidebar = (
    <div
      className="flex h-full flex-col"
      style={{ backgroundColor: 'var(--bg-sidebar)', color: 'var(--text-sidebar)' }}
    >
      {/* Marca Aula Web */}
      <div
        className="flex items-center gap-3 px-5 py-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}
      >
        <AulaWebEmblem />
        <div className="min-w-0">
          <div className="font-editorial truncate text-lg font-bold tracking-tight text-white">
            Aula Web
          </div>
          <div className="truncate text-xs" style={{ color: 'var(--text-sidebar-muted)' }}>
            {estudiante.colegio}
          </div>
        </div>
      </div>

      {/* Menú lateral: exactamente 6 secciones */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Menú principal">
        {SECCIONES_NAV.map((item) => {
          const activo = item.id === seccionActiva;
          const contador =
            item.id === 'tareas'
              ? tareasPendientes
              : item.id === 'notas' && cursosEnRiesgo > 0
                ? cursosEnRiesgo
                : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onCambiarSeccion(item.id);
                setMenuMovilAbierto(false);
              }}
              aria-current={activo ? 'page' : undefined}
              className="flex w-full items-center justify-between gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors"
              style={{
                backgroundColor: activo ? 'var(--bg-sidebar-active)' : 'transparent',
                color: activo ? '#FFFFFF' : 'var(--text-sidebar)',
              }}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  style={{ color: activo ? 'var(--accent-gold)' : 'var(--text-sidebar-muted)' }}
                >
                  {item.icono}
                </span>
                <span className="truncate">{item.etiqueta}</span>
              </span>

              {contador > 0 && (
                <span
                  className="tabular-nums text-xs font-semibold"
                  style={{ color: 'var(--accent-gold)' }}
                  aria-label={
                    item.id === 'tareas'
                      ? `${contador} tareas pendientes`
                      : `${contador} cursos en riesgo`
                  }
                >
                  {contador}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Pie del menú lateral */}
      <div
        className="px-5 py-4"
        style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}
      >
        <p className="truncate text-xs font-semibold text-white">{estudiante.nombreCompleto}</p>
        <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--text-sidebar-muted)' }}>
          {estudiante.grado}
        </p>
        <p className="tabular-nums mt-0.5 text-[11px]" style={{ color: 'var(--text-sidebar-muted)' }}>
          Carné {estudiante.carnet} · Ciclo {estudiante.cicloLectivo}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Barra lateral fija en escritorio */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[256px]">
        {contenidoSidebar}
      </aside>

      {/* Menú desplegable en móvil */}
      {menuMovilAbierto && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
        >
          <div
            className="fixed inset-0 bg-black/55"
            onClick={() => setMenuMovilAbierto(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-4 z-20 rounded-md p-2 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {contenidoSidebar}
          </div>
        </div>
      )}

      {/* Contenedor principal */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-[256px]">
        {/* Barra superior limpia */}
        <header
          className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 px-4 sm:px-6 lg:h-16 lg:px-8"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(true)}
              aria-label="Abrir menú de navegación"
              className="aw-btn-ghost inline-flex h-10 w-10 items-center justify-center lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div
                className="flex items-center gap-1.5 text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="truncate">Aula Web</span>
                <span className="hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="hidden truncate sm:inline">Ciclo {estudiante.cicloLectivo}</span>
              </div>
              <h1
                className="font-editorial truncate text-lg font-bold sm:text-xl"
                style={{ color: 'var(--text-primary)' }}
              >
                {actual.etiqueta}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => onCambiarSeccion('perfil')}
              aria-label={`Ver perfil de ${estudiante.nombreCompleto}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--brand-primary)',
                color: '#FFFFFF',
                border: '2px solid var(--accent-gold)',
              }}
            >
              {iniciales}
            </button>
          </div>
        </header>

        {/* Área de contenido */}
        <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
