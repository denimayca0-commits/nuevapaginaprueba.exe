import { type ReactNode, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckSquare,
  ClipboardCheck,
  Home,
  Megaphone,
  Menu,
  User,
  X,
} from 'lucide-react';
import { COLEGIO, PLATAFORMA } from '../../lib/colegio';
import type {
  EstudiantePerfil,
  ProfesorPerfil,
  RolUsuario,
  SeccionEstudiante,
  SeccionNav,
  SeccionProfesor,
} from '../../lib/types';
import { ThemeToggle } from './ThemeToggle';

interface NavConfig<T extends SeccionNav = SeccionNav> {
  id: T;
  etiqueta: string;
  hash: string;
  icono: ReactNode;
}

export const NAV_ESTUDIANTE: NavConfig<SeccionEstudiante>[] = [
  { id: 'inicio', etiqueta: 'Inicio', hash: '#/', icono: <Home className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'cursos', etiqueta: 'Mis cursos', hash: '#/cursos', icono: <BookOpen className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'tareas', etiqueta: 'Tareas', hash: '#/tareas', icono: <CheckSquare className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'notas', etiqueta: 'Notas', hash: '#/notas', icono: <Award className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'anuncios', etiqueta: 'Anuncios', hash: '#/anuncios', icono: <Megaphone className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'perfil', etiqueta: 'Perfil', hash: '#/perfil', icono: <User className="h-4 w-4" strokeWidth={1.5} /> },
];

export const NAV_PROFESOR: NavConfig<SeccionProfesor>[] = [
  { id: 'inicio', etiqueta: 'Inicio', hash: '#/', icono: <Home className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'cursos', etiqueta: 'Mis cursos', hash: '#/cursos', icono: <BookOpen className="h-4 w-4" strokeWidth={1.5} /> },
  {
    id: 'por-calificar',
    etiqueta: 'Por calificar',
    hash: '#/por-calificar',
    icono: <ClipboardCheck className="h-4 w-4" strokeWidth={1.5} />,
  },
  { id: 'anuncios', etiqueta: 'Anuncios', hash: '#/anuncios', icono: <Megaphone className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'perfil', etiqueta: 'Perfil', hash: '#/perfil', icono: <User className="h-4 w-4" strokeWidth={1.5} /> },
];

interface SidebarLayoutProps {
  rol: RolUsuario;
  onCambiarRol: (rol: RolUsuario) => void;
  estudiante: EstudiantePerfil;
  profesor: ProfesorPerfil;
  seccionActiva: SeccionNav;
  cursoActivoTitulo?: string;
  cursoActivoCodigo?: string;
  onCambiarSeccion: (seccion: SeccionNav) => void;
  tareasPendientes: number;
  cursosEnRiesgo: number;
  entregasPorCalificar: number;
  children: ReactNode;
}

export function SidebarLayout({
  rol,
  onCambiarRol,
  estudiante,
  profesor,
  seccionActiva,
  cursoActivoTitulo,
  cursoActivoCodigo,
  onCambiarSeccion,
  tareasPendientes,
  cursosEnRiesgo,
  entregasPorCalificar,
  children,
}: SidebarLayoutProps) {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const navItems: NavConfig[] = rol === 'profesor' ? NAV_PROFESOR : NAV_ESTUDIANTE;
  const actual = navItems.find((s) => s.id === seccionActiva) ?? navItems[0];

  const contenidoSidebar = (
    <div
      className="flex h-full flex-col"
      style={{ backgroundColor: 'var(--bg-sidebar)', color: 'var(--text-sidebar)' }}
    >
      {/* Marca principal Kairos + logo pequeño y nombre corto del colegio */}
      <div
        className="px-4 py-4 space-y-2.5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.09)' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="text-base font-semibold tracking-tight text-white"
            style={{ letterSpacing: '-0.015em' }}
          >
            {PLATAFORMA.nombre}
          </span>
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-white p-0.5">
            <img
              src={COLEGIO.logo}
              alt={`Escudo de ${COLEGIO.nombre}`}
              className="h-full w-full object-contain"
            />
          </span>
          <span
            className="truncate text-xs font-medium"
            style={{ color: 'var(--text-sidebar-muted)' }}
          >
            {COLEGIO.nombreCorto}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3" aria-label="Menú principal">
        {navItems.map((item) => {
          const activo = item.id === seccionActiva;
          const contador =
            rol === 'estudiante'
              ? item.id === 'tareas'
                ? tareasPendientes
                : item.id === 'notas' && cursosEnRiesgo > 0
                  ? cursosEnRiesgo
                  : 0
              : item.id === 'por-calificar'
                ? entregasPorCalificar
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
              className="flex w-full items-center justify-between gap-2 rounded-[5px] px-3 py-2 text-left text-[13.5px] font-medium transition-colors"
              style={{
                backgroundColor: activo ? 'var(--bg-sidebar-active)' : 'transparent',
                color: activo ? '#FFFFFF' : 'var(--text-sidebar)',
              }}
            >
              <span className="flex min-w-0 items-center gap-2.5">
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
                  className="tabular-nums text-xs font-medium"
                  style={{ color: 'var(--accent-gold)' }}
                  aria-label={
                    item.id === 'tareas'
                      ? `${contador} tareas pendientes`
                      : item.id === 'notas'
                        ? `${contador} cursos en riesgo`
                        : `${contador} entregas por calificar`
                  }
                >
                  {contador}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div
        className="px-4 py-3.5 text-xs"
        style={{ borderTop: '1px solid rgba(255,255,255,0.09)' }}
      >
        {rol === 'estudiante' ? (
          <>
            <p className="truncate font-medium text-white">{estudiante.nombreCompleto}</p>
            <p className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--text-sidebar-muted)' }}>
              {estudiante.grado}
            </p>
            <p className="tabular-nums mt-0.5 text-[11px]" style={{ color: 'var(--text-sidebar-muted)' }}>
              Carné {estudiante.carnet} · {COLEGIO.cicloLectivo}
            </p>
          </>
        ) : (
          <>
            <p className="truncate font-medium text-white">{profesor.nombreCompleto}</p>
            <p className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--text-sidebar-muted)' }}>
              Docente · 5to. Bachillerato &quot;A&quot;
            </p>
            <p className="tabular-nums mt-0.5 text-[11px]" style={{ color: 'var(--text-sidebar-muted)' }}>
              {profesor.codigoDocente} · {COLEGIO.ciudad}
            </p>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Barra lateral fija en escritorio */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[236px]">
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
            className="fixed inset-0 bg-black/50"
            onClick={() => setMenuMovilAbierto(false)}
          />
          <div className="relative z-10 flex w-64 max-w-[82vw] flex-col">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(false)}
              aria-label="Cerrar menú"
              className="absolute right-2.5 top-3.5 z-20 rounded-[5px] p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
            {contenidoSidebar}
          </div>
        </div>
      )}

      {/* Contenedor principal */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-[236px]">
        {/* Barra superior sobria con migas de pan Kairos */}
        <header
          className="sticky top-0 z-20 flex h-13 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(true)}
              aria-label="Abrir menú de navegación"
              className="aw-btn-ghost inline-flex h-8 w-8 items-center justify-center shrink-0 lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <nav aria-label="Migas de pan" className="flex min-w-0 items-center gap-1.5 text-[13px]">
              <button
                type="button"
                onClick={() => onCambiarSeccion('inicio')}
                className="hidden sm:inline font-medium hover:underline whitespace-nowrap"
                style={{ color: 'var(--text-muted)' }}
              >
                {PLATAFORMA.nombre}
              </button>
              <span className="hidden sm:inline" style={{ color: 'var(--text-muted)' }} aria-hidden="true">
                /
              </span>

              {cursoActivoCodigo && cursoActivoTitulo ? (
                <>
                  <button
                    type="button"
                    onClick={() => onCambiarSeccion('cursos')}
                    className="hidden md:inline hover:underline whitespace-nowrap"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Mis cursos
                  </button>
                  <span className="hidden md:inline" style={{ color: 'var(--text-muted)' }} aria-hidden="true">
                    /
                  </span>
                  <span className="font-semibold whitespace-nowrap" style={{ color: 'var(--brand-primary-text)' }}>
                    {cursoActivoCodigo}
                  </span>
                  <span className="hidden lg:inline truncate" style={{ color: 'var(--text-secondary)' }}>
                    · {cursoActivoTitulo}
                  </span>
                </>
              ) : (
                <span className="font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                  {actual.etiqueta}
                </span>
              )}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Selector de rol: Ver como Estudiante / Profesor */}
            <div className="flex items-center gap-1.5">
              <span
                className="hidden sm:inline text-xs whitespace-nowrap"
                style={{ color: 'var(--text-muted)' }}
              >
                Ver como:
              </span>
              <div
                role="group"
                aria-label="Ver como Estudiante o Profesor"
                className="inline-flex rounded-[5px] p-0.5"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onCambiarRol('estudiante')}
                  aria-pressed={rol === 'estudiante'}
                  className="rounded-[4px] px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: rol === 'estudiante' ? 'var(--brand-primary)' : 'transparent',
                    color: rol === 'estudiante' ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  Estudiante
                </button>
                <button
                  type="button"
                  onClick={() => onCambiarRol('profesor')}
                  aria-pressed={rol === 'profesor'}
                  className="rounded-[4px] px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: rol === 'profesor' ? 'var(--brand-primary)' : 'transparent',
                    color: rol === 'profesor' ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  Profesor
                </button>
              </div>
            </div>

            <ThemeToggle />
          </div>
        </header>

        {/* Área de contenido */}
        <main className="mx-auto w-full max-w-[1080px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
