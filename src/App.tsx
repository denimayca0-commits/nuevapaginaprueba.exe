import { useEffect, useMemo, useState } from 'react';
import {
  ACTIVIDADES_INICIALES,
  ANUNCIOS_INICIALES,
  CURSOS_INICIALES,
  ESTUDIANTE_ACTUAL,
} from '../lib/data';
import { actualizarPunteoActividad, calcularResumenGeneral } from '../lib/notas';
import type { Actividad, SeccionNav } from '../lib/types';
import { AnunciosView } from './components/AnunciosView';
import { CursosView } from './components/CursosView';
import { InicioView } from './components/InicioView';
import { NotasView } from './components/NotasView';
import { PerfilView } from './components/PerfilView';
import { SECCIONES_NAV, SidebarLayout } from './components/SidebarLayout';
import { TareasView } from './components/TareasView';

function leerSeccionDesdeRuta(): SeccionNav {
  if (typeof window === 'undefined') return 'inicio';
  const ruta = window.location.pathname.replace(/\/+$/, '') || '/';
  const encontrada = SECCIONES_NAV.find((s) => s.ruta === ruta);
  return encontrada ? encontrada.id : 'inicio';
}

export default function App() {
  const [seccion, setSeccion] = useState<SeccionNav>(leerSeccionDesdeRuta);
  const [actividades, setActividades] = useState<Actividad[]>(() => ACTIVIDADES_INICIALES);
  const [cursoContexto, setCursoContexto] = useState<string>('');
  const [hayCambios, setHayCambios] = useState<boolean>(false);

  // Sincronización con navegación del navegador (rutas tipo App Router)
  useEffect(() => {
    const onPopState = () => {
      setSeccion(leerSeccionDesdeRuta());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navegarA = (destino: SeccionNav, cursoId?: string) => {
    setSeccion(destino);
    setCursoContexto(cursoId ?? '');
    const config = SECCIONES_NAV.find((s) => s.id === destino);
    if (config && window.location.pathname !== config.ruta) {
      window.history.pushState(null, '', config.ruta);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Cálculo 100% automático derivado exclusivamente de las actividades
  const resumenGeneral = useMemo(
    () => calcularResumenGeneral(CURSOS_INICIALES, actividades),
    [actividades]
  );

  const handleEntregarActividad = (actividadId: string) => {
    setActividades((prev) =>
      prev.map((act) =>
        act.id === actividadId && act.estado === 'pendiente'
          ? { ...act, estado: 'entregada' }
          : act
      )
    );
    setHayCambios(true);
  };

  const handleCambiarPunteo = (actividadId: string, nuevoPunteo: number | null) => {
    setActividades((prev) => actualizarPunteoActividad(prev, actividadId, nuevoPunteo));
    setHayCambios(true);
  };

  const handleRestablecer = () => {
    setActividades(ACTIVIDADES_INICIALES);
    setHayCambios(false);
  };

  return (
    <SidebarLayout
      estudiante={ESTUDIANTE_ACTUAL}
      seccionActiva={seccion}
      onCambiarSeccion={(s) => navegarA(s)}
      tareasPendientes={resumenGeneral.tareasPendientes}
      cursosEnRiesgo={resumenGeneral.cursosEnRiesgo}
    >
      {seccion === 'inicio' && (
        <InicioView
          estudiante={ESTUDIANTE_ACTUAL}
          cursos={CURSOS_INICIALES}
          actividades={actividades}
          anuncios={ANUNCIOS_INICIALES}
          resumen={resumenGeneral}
          onNavegar={navegarA}
        />
      )}

      {seccion === 'cursos' && (
        <CursosView
          resumenPorCurso={resumenGeneral.resumenPorCurso}
          onAbrirSeccionCurso={navegarA}
        />
      )}

      {seccion === 'tareas' && (
        <TareasView
          key={`tareas-${cursoContexto}`}
          cursos={CURSOS_INICIALES}
          actividades={actividades}
          cursoFiltroInicial={cursoContexto || 'TODOS'}
          onEntregarActividad={handleEntregarActividad}
        />
      )}

      {seccion === 'notas' && (
        <NotasView
          key={`notas-${cursoContexto}`}
          resumen={resumenGeneral}
          cursoSeleccionadoInicial={cursoContexto}
          hayCambiosPersonalizados={hayCambios}
          onCambiarPunteo={handleCambiarPunteo}
          onRestablecer={handleRestablecer}
        />
      )}

      {seccion === 'anuncios' && (
        <AnunciosView cursos={CURSOS_INICIALES} anuncios={ANUNCIOS_INICIALES} />
      )}

      {seccion === 'perfil' && (
        <PerfilView estudiante={ESTUDIANTE_ACTUAL} resumen={resumenGeneral} />
      )}
    </SidebarLayout>
  );
}
