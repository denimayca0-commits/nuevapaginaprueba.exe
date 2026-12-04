import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type {
  EstudiantePerfil,
  ProfesorPerfil,
  ResumenGeneralEstudiante,
  RolUsuario,
} from '../../lib/types';

interface PerfilViewProps {
  rol: RolUsuario;
  estudiante: EstudiantePerfil;
  profesor: ProfesorPerfil;
  resumenEstudiante: ResumenGeneralEstudiante;
  cursosCount: number;
  estudiantesCount: number;
  porCalificarCount: number;
  onRestablecerDatos: () => void;
}

export function PerfilView({
  rol,
  estudiante,
  profesor,
  resumenEstudiante,
  cursosCount,
  estudiantesCount,
  porCalificarCount,
  onRestablecerDatos,
}: PerfilViewProps) {
  const [confirmarReset, setConfirmarReset] = useState(false);
  const [mensajeReset, setMensajeReset] = useState(false);

  const filasEstudiante: Array<[string, string]> = [
    ['Nombre completo', estudiante.nombreCompleto],
    ['Carné estudiantil', estudiante.carnet],
    ['Correo institucional', estudiante.correo],
    ['Grado y sección', `${estudiante.grado} · ${estudiante.seccion}`],
    ['Jornada', estudiante.jornada],
    ['Establecimiento', estudiante.colegio],
    ['Encargado registrado', `${estudiante.encargado} (${estudiante.telefonoEncargado})`],
    ['Promedio actual', `${resumenEstudiante.promedioGeneral.toFixed(1)} pts (${resumenEstudiante.cursosAprobados} de ${resumenEstudiante.cursosTotales} aprobados)`],
  ];

  const filasProfesor: Array<[string, string]> = [
    ['Nombre completo', profesor.nombreCompleto],
    ['Código docente', profesor.codigoDocente],
    ['Correo institucional', profesor.correo],
    ['Departamento', profesor.departamento],
    ['Establecimiento', profesor.colegio],
    ['Jornada', profesor.jornada],
    ['Oficina', profesor.oficina],
    ['Horario de atención', profesor.horarioAtencion],
    ['Carga académica', `${cursosCount} cursos · ${estudiantesCount} estudiantes · ${porCalificarCount} entregas por calificar`],
  ];

  const filas = rol === 'profesor' ? filasProfesor : filasEstudiante;

  return (
    <div className="space-y-8 max-w-2xl">
      <header className="pb-4 border-b aw-divider">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Perfil
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {rol === 'profesor' ? profesor.nombreCompleto : estudiante.nombreCompleto} · Ciclo{' '}
          {estudiante.cicloLectivo}
        </p>
      </header>

      <dl className="divide-y aw-divider border-b aw-divider">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
            <dt className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {etiqueta}
            </dt>
            <dd className="tabular-nums text-sm sm:col-span-2" style={{ color: 'var(--text-primary)' }}>
              {valor}
            </dd>
          </div>
        ))}
      </dl>

      <div className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
        {estudiante.versiculoCiclo}
      </div>

      {/* Restablecer datos locales de prueba */}
      <section className="pt-4 border-t aw-divider space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Datos locales guardados
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Los cambios hechos como Estudiante o Profesor se conservan en este navegador.
            </p>
          </div>

          {confirmarReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onRestablecerDatos();
                  setConfirmarReset(false);
                  setMensajeReset(true);
                }}
                className="rounded-[5px] px-3 py-1.5 text-xs font-medium text-white"
                style={{ backgroundColor: 'var(--status-risk-text)' }}
              >
                Confirmar restablecimiento
              </button>
              <button
                type="button"
                onClick={() => setConfirmarReset(false)}
                className="aw-btn-ghost px-3 py-1.5 text-xs"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setConfirmarReset(true);
                setMensajeReset(false);
              }}
              className="aw-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              Restablecer datos iniciales
            </button>
          )}
        </div>

        {mensajeReset && (
          <p className="text-xs font-medium" style={{ color: 'var(--status-ok-text)' }}>
            Los datos iniciales fueron restaurados.
          </p>
        )}
      </section>
    </div>
  );
}
