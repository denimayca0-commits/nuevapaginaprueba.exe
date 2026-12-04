import { BookOpen, GraduationCap, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { NOTA_MINIMA_APROBACION } from '../../lib/notas';
import type { EstudiantePerfil, ResumenGeneralEstudiante } from '../../lib/types';

interface PerfilViewProps {
  estudiante: EstudiantePerfil;
  resumen: ResumenGeneralEstudiante;
}

export function PerfilView({ estudiante, resumen }: PerfilViewProps) {
  const iniciales = estudiante.nombreCompleto
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Tarjeta principal del estudiante */}
      <section className="aw-card p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: '#FFFFFF',
              border: '3px solid var(--accent-gold)',
            }}
            aria-hidden="true"
          >
            {iniciales}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold" style={{ color: 'var(--accent-gold-text)' }}>
              {estudiante.colegio} · {estudiante.lemaColegio}
            </p>
            <h2
              className="font-editorial mt-0.5 text-2xl font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {estudiante.nombreCompleto}
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {estudiante.grado} · {estudiante.seccion} · Carné{' '}
              <span className="tabular-nums font-semibold">{estudiante.carnet}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Datos académicos y personales */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="aw-card p-6 lg:col-span-7">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Información del estudiante
          </h3>
          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="aw-surface-subtle rounded-lg p-3.5">
              <dt className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Correo institucional
              </dt>
              <dd
                className="tabular-nums mt-1 truncate text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {estudiante.correo}
              </dd>
            </div>

            <div className="aw-surface-subtle rounded-lg p-3.5">
              <dt className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                Jornada y ciclo
              </dt>
              <dd className="mt-1 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {estudiante.jornada} · {estudiante.cicloLectivo}
              </dd>
            </div>

            <div className="aw-surface-subtle rounded-lg p-3.5">
              <dt className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                Encargado registrado
              </dt>
              <dd className="mt-1 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {estudiante.encargado}
              </dd>
            </div>

            <div className="aw-surface-subtle rounded-lg p-3.5">
              <dt className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                Teléfono de contacto
              </dt>
              <dd
                className="tabular-nums mt-1 text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {estudiante.telefonoEncargado}
              </dd>
            </div>
          </dl>
        </section>

        <section className="aw-card p-6 lg:col-span-5">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Situación académica actual
          </h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div
              className="flex items-center justify-between pb-3"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <dt className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                <BookOpen className="h-4 w-4" aria-hidden="true" style={{ color: 'var(--accent-gold)' }} />
                Promedio general
              </dt>
              <dd
                className="tabular-nums font-bold"
                style={{
                  color:
                    resumen.promedioGeneral >= NOTA_MINIMA_APROBACION
                      ? 'var(--brand-primary-text)'
                      : 'var(--status-risk-text)',
                }}
              >
                {resumen.promedioGeneral.toFixed(1)} / 100
              </dd>
            </div>

            <div
              className="flex items-center justify-between pb-3"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <dt style={{ color: 'var(--text-secondary)' }}>Cursos aprobados</dt>
              <dd className="tabular-nums font-semibold" style={{ color: 'var(--status-ok-text)' }}>
                {resumen.cursosAprobados} de {resumen.cursosTotales}
              </dd>
            </div>

            <div
              className="flex items-center justify-between pb-3"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <dt style={{ color: 'var(--text-secondary)' }}>Cursos en riesgo (&lt; 60 pts)</dt>
              <dd
                className="tabular-nums font-semibold"
                style={{
                  color:
                    resumen.cursosEnRiesgo > 0
                      ? 'var(--status-risk-text)'
                      : 'var(--status-ok-text)',
                }}
              >
                {resumen.cursosEnRiesgo}
              </dd>
            </div>

            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" style={{ color: 'var(--brand-primary)' }} />
                Licencia de la plataforma
              </dt>
              <dd className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                Aula Web · Software Libre
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
