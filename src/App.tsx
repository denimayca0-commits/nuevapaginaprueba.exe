import { useEffect, useMemo, useState } from 'react';
import { ESTUDIANTE_ACTUAL, PROFESOR_ACTUAL } from '../lib/data';
import {
  actualizarPunteoEntrega,
  calcularResumenGeneral,
  claveEntrega,
  claveMaterialVisto,
  obtenerEntregasPorCalificar,
  proyectarActividadesEstudiante,
  reordenarModuloCurso,
} from '../lib/notas';
import {
  cargarEstadoAula,
  cargarRolGuardado,
  guardarEstadoAula,
  guardarRol,
  restablecerEstadoAula,
} from '../lib/storage';
import type {
  ActividadBase,
  CategoriaActividad,
  EstadoAulaWeb,
  MaterialModulo,
  RolUsuario,
  SeccionNav,
  TabCurso,
  UnidadId,
} from '../lib/types';
import { AnunciosView } from './components/AnunciosView';
import { CursoDetalleView } from './components/CursoDetalleView';
import { CursosView } from './components/CursosView';
import { InicioView } from './components/InicioView';
import { NotasView } from './components/NotasView';
import { PerfilView } from './components/PerfilView';
import { PorCalificarView } from './components/PorCalificarView';
import { SidebarLayout } from './components/SidebarLayout';
import { TareasView } from './components/TareasView';
import { fechaHoyIso, formatearFechaCorta } from './utils/format';

interface RutaActiva {
  vista: SeccionNav | 'curso';
  cursoCodigo?: string;
  tabCurso?: TabCurso;
}

const TABS_VALIDAS: readonly TabCurso[] = ['modulos', 'tareas', 'notas', 'anuncios'];

function parsearHash(): RutaActiva {
  if (typeof window === 'undefined') return { vista: 'inicio' };
  const raw = window.location.hash.replace(/^#/, '').replace(/\/+$/, '') || '/';
  const partes = raw.split('/').filter(Boolean);

  if (partes.length === 0) return { vista: 'inicio' };
  const primero = partes[0].toLowerCase();

  if (primero === 'curso' && partes[1]) {
    const tabRaw = partes[2]?.toLowerCase() as TabCurso | undefined;
    const tabCurso: TabCurso =
      tabRaw && TABS_VALIDAS.includes(tabRaw) ? tabRaw : 'modulos';
    return {
      vista: 'curso',
      cursoCodigo: decodeURIComponent(partes[1]).toUpperCase(),
      tabCurso,
    };
  }

  if (primero === 'cursos') return { vista: 'cursos' };
  if (primero === 'tareas') return { vista: 'tareas' };
  if (primero === 'notas') return { vista: 'notas' };
  if (primero === 'por-calificar') return { vista: 'por-calificar' };
  if (primero === 'anuncios') return { vista: 'anuncios' };
  if (primero === 'perfil') return { vista: 'perfil' };

  return { vista: 'inicio' };
}

function hashDeSeccion(seccion: SeccionNav): string {
  switch (seccion) {
    case 'inicio':
      return '#/';
    case 'cursos':
      return '#/cursos';
    case 'tareas':
      return '#/tareas';
    case 'notas':
      return '#/notas';
    case 'por-calificar':
      return '#/por-calificar';
    case 'anuncios':
      return '#/anuncios';
    case 'perfil':
      return '#/perfil';
  }
}

export default function App() {
  const [rol, setRol] = useState<RolUsuario>(cargarRolGuardado);
  const [estado, setEstado] = useState<EstadoAulaWeb>(cargarEstadoAula);
  const [ruta, setRuta] = useState<RutaActiva>(parsearHash);
  const [actividadFocoId, setActividadFocoId] = useState<string | undefined>(undefined);

  // Persistir estado en localStorage ante cada cambio
  useEffect(() => {
    guardarEstadoAula(estado);
  }, [estado]);

  // Persistir rol en localStorage
  useEffect(() => {
    guardarRol(rol);
  }, [rol]);

  // Escuchar cambios de hash (navegación atrás/adelante y enlaces directos #/curso/MAT-501)
  useEffect(() => {
    const onHashChange = () => {
      setRuta(parsearHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navegarSeccion = (destino: SeccionNav) => {
    setActividadFocoId(undefined);
    const hash = hashDeSeccion(destino);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRuta({ vista: destino });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const abrirCurso = (codigoCurso: string, tab: TabCurso = 'modulos', actividadId?: string) => {
    const codigo = codigoCurso.toUpperCase();
    setActividadFocoId(actividadId);
    const hash = tab === 'modulos' ? `#/curso/${codigo}` : `#/curso/${codigo}/${tab}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRuta({ vista: 'curso', cursoCodigo: codigo, tabCurso: tab });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCambiarRol = (nuevoRol: RolUsuario) => {
    setRol(nuevoRol);
    // Si estamos en una sección exclusiva de otro rol, llevar a Inicio
    if (nuevoRol === 'profesor' && (ruta.vista === 'tareas' || ruta.vista === 'notas')) {
      navegarSeccion('inicio');
    } else if (nuevoRol === 'estudiante' && ruta.vista === 'por-calificar') {
      navegarSeccion('inicio');
    }
  };

  // Proyección de actividades y resumen del estudiante actual (100% derivado desde /lib/notas.ts)
  const actividadesEstudiante = useMemo(
    () =>
      proyectarActividadesEstudiante(
        estado.actividadesBase,
        estado.entregas,
        ESTUDIANTE_ACTUAL.id
      ),
    [estado.actividadesBase, estado.entregas]
  );

  const resumenEstudiante = useMemo(
    () => calcularResumenGeneral(estado.cursos, actividadesEstudiante),
    [estado.cursos, actividadesEstudiante]
  );

  // Cola global "Por calificar" para el profesor
  const entregasPorCalificar = useMemo(
    () =>
      obtenerEntregasPorCalificar(
        estado.cursos,
        estado.estudiantes,
        estado.actividadesBase,
        estado.entregas
      ),
    [estado.cursos, estado.estudiantes, estado.actividadesBase, estado.entregas]
  );

  // --- Handlers compartidos (sincronizados en localStorage entre Profesor y Estudiante) ---

  const handleEntregarEstudiante = (
    actividadId: string,
    datos: { enlaceEntrega?: string; textoEntrega?: string }
  ) => {
    const key = claveEntrega(actividadId, ESTUDIANTE_ACTUAL.id);
    setEstado((prev) => ({
      ...prev,
      entregas: {
        ...prev.entregas,
        [key]: {
          ...prev.entregas[key],
          actividadId,
          estudianteId: ESTUDIANTE_ACTUAL.id,
          estado: 'entregada',
          puntosObtenidos: null,
          enlaceEntrega: datos.enlaceEntrega,
          textoEntrega: datos.textoEntrega,
          fechaEntregado: fechaHoyIso(),
        },
      },
    }));
  };

  const handleCalificarEntrega = (
    actividad: ActividadBase,
    estudianteId: string,
    puntos: number | null,
    retroalimentacion?: string
  ) => {
    setEstado((prev) => ({
      ...prev,
      entregas: actualizarPunteoEntrega(
        prev.entregas,
        actividad,
        estudianteId,
        puntos,
        retroalimentacion
      ),
    }));
  };

  const handleToggleMaterialVisto = (materialId: string) => {
    const key = claveMaterialVisto(ESTUDIANTE_ACTUAL.id, materialId);
    setEstado((prev) => ({
      ...prev,
      materialesVistos: {
        ...prev.materialesVistos,
        [key]: !prev.materialesVistos[key],
      },
    }));
  };

  const handleCrearModulo = (
    cursoId: string,
    datos: { unidad: UnidadId; titulo: string; resumen: string }
  ) => {
    setEstado((prev) => {
      const delCurso = prev.modulos.filter((m) => m.cursoId === cursoId);
      const siguienteOrden =
        delCurso.reduce((max, m) => Math.max(max, m.orden), 0) + 1;
      const nuevo = {
        id: `mod-${Date.now()}`,
        cursoId,
        unidad: datos.unidad,
        titulo: datos.titulo,
        resumen: datos.resumen,
        orden: siguienteOrden,
        oculto: false,
        materiales: [],
      };
      return { ...prev, modulos: [...prev.modulos, nuevo] };
    });
  };

  const handleEditarModulo = (
    moduloId: string,
    datos: { titulo: string; resumen: string }
  ) => {
    setEstado((prev) => ({
      ...prev,
      modulos: prev.modulos.map((m) =>
        m.id === moduloId ? { ...m, titulo: datos.titulo, resumen: datos.resumen } : m
      ),
    }));
  };

  const handleReordenarModulo = (
    cursoId: string,
    moduloId: string,
    direccion: 'subir' | 'bajar'
  ) => {
    setEstado((prev) => ({
      ...prev,
      modulos: reordenarModuloCurso(prev.modulos, cursoId, moduloId, direccion),
    }));
  };

  const handleToggleOcultoModulo = (moduloId: string) => {
    setEstado((prev) => ({
      ...prev,
      modulos: prev.modulos.map((m) =>
        m.id === moduloId ? { ...m, oculto: !m.oculto } : m
      ),
    }));
  };

  const handleEliminarModulo = (moduloId: string) => {
    setEstado((prev) => ({
      ...prev,
      modulos: prev.modulos.filter((m) => m.id !== moduloId),
    }));
  };

  const handleAgregarMaterial = (
    moduloId: string,
    material: Omit<MaterialModulo, 'id'>
  ) => {
    const nuevoMat: MaterialModulo = {
      ...material,
      id: `mat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    setEstado((prev) => ({
      ...prev,
      modulos: prev.modulos.map((m) =>
        m.id === moduloId ? { ...m, materiales: [...m.materiales, nuevoMat] } : m
      ),
    }));
  };

  const handleEliminarMaterial = (moduloId: string, materialId: string) => {
    setEstado((prev) => ({
      ...prev,
      modulos: prev.modulos.map((m) =>
        m.id === moduloId
          ? { ...m, materiales: m.materiales.filter((mat) => mat.id !== materialId) }
          : m
      ),
    }));
  };

  const handleCrearTarea = (
    cursoId: string,
    datos: {
      titulo: string;
      unidad: UnidadId;
      categoria: CategoriaActividad;
      puntajeMaximo: number;
      fechaEntrega: string;
      descripcion: string;
      moduloId?: string;
    }
  ) => {
    const nuevaId = `${cursoId}-act-${Date.now()}`;
    const nuevaActividad: ActividadBase = {
      id: nuevaId,
      cursoId,
      unidad: datos.unidad,
      categoria: datos.categoria,
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      fechaEntrega: datos.fechaEntrega,
      puntajeMaximo: datos.puntajeMaximo,
    };

    setEstado((prev) => {
      const nuevasEntregas = { ...prev.entregas };
      prev.estudiantes.forEach((est) => {
        nuevasEntregas[claveEntrega(nuevaId, est.id)] = {
          actividadId: nuevaId,
          estudianteId: est.id,
          estado: 'pendiente',
          puntosObtenidos: null,
        };
      });

      const nuevosModulos = datos.moduloId
        ? prev.modulos.map((m) =>
            m.id === datos.moduloId
              ? {
                  ...m,
                  materiales: [
                    ...m.materiales,
                    {
                      id: `mat-tar-${Date.now()}`,
                      tipo: 'tarea' as const,
                      titulo: datos.titulo,
                      fechaPublicacion: fechaHoyIso(),
                      meta: `${datos.puntajeMaximo} pts · Entrega ${formatearFechaCorta(datos.fechaEntrega)}`,
                      actividadId: nuevaId,
                    },
                  ],
                }
              : m
          )
        : prev.modulos;

      return {
        ...prev,
        actividadesBase: [...prev.actividadesBase, nuevaActividad],
        entregas: nuevasEntregas,
        modulos: nuevosModulos,
      };
    });
  };

  const handlePublicarAnuncio = (datos: {
    cursoId: string | null;
    titulo: string;
    contenido: string;
  }) => {
    const curso = datos.cursoId
      ? estado.cursos.find((c) => c.id === datos.cursoId)
      : null;

    setEstado((prev) => ({
      ...prev,
      anuncios: [
        {
          id: `anu-${Date.now()}`,
          cursoId: datos.cursoId,
          autor: PROFESOR_ACTUAL.nombreCompleto,
          cargo: curso ? `Catedrático · ${curso.nombre}` : PROFESOR_ACTUAL.departamento,
          titulo: datos.titulo,
          contenido: datos.contenido,
          fecha: fechaHoyIso(),
        },
        ...prev.anuncios,
      ],
    }));
  };

  const handleRestablecerDatos = () => {
    const nuevo = restablecerEstadoAula();
    setEstado(nuevo);
  };

  // Resolver curso activo cuando ruta.vista === 'curso'
  const cursoActivo =
    ruta.vista === 'curso' && ruta.cursoCodigo
      ? estado.cursos.find(
          (c) =>
            c.codigo.toUpperCase() === ruta.cursoCodigo ||
            c.id.toUpperCase() === ruta.cursoCodigo
        )
      : undefined;

  const resumenCursoActivo = cursoActivo
    ? resumenEstudiante.resumenPorCurso.find((r) => r.curso.id === cursoActivo.id)
    : undefined;

  const seccionSidebarActiva: SeccionNav =
    ruta.vista === 'curso' ? 'cursos' : ruta.vista;

  return (
    <SidebarLayout
      rol={rol}
      onCambiarRol={handleCambiarRol}
      estudiante={ESTUDIANTE_ACTUAL}
      profesor={PROFESOR_ACTUAL}
      seccionActiva={seccionSidebarActiva}
      cursoActivoCodigo={cursoActivo?.codigo}
      cursoActivoTitulo={cursoActivo?.nombre}
      onCambiarSeccion={navegarSeccion}
      tareasPendientes={resumenEstudiante.tareasPendientes}
      cursosEnRiesgo={resumenEstudiante.cursosEnRiesgo}
      entregasPorCalificar={entregasPorCalificar.length}
    >
      {ruta.vista === 'curso' && cursoActivo && resumenCursoActivo ? (
        <CursoDetalleView
          curso={cursoActivo}
          tabActiva={ruta.tabCurso ?? 'modulos'}
          actividadFocoId={actividadFocoId}
          onCambiarTab={(tab) => abrirCurso(cursoActivo.codigo, tab)}
          onVolverCursos={() => navegarSeccion('cursos')}
          rol={rol}
          estudianteId={ESTUDIANTE_ACTUAL.id}
          estudiantes={estado.estudiantes}
          actividadesBase={estado.actividadesBase}
          actividadesEstudiante={actividadesEstudiante}
          entregas={estado.entregas}
          resumenCursoEstudiante={resumenCursoActivo}
          modulos={estado.modulos}
          materialesVistos={estado.materialesVistos}
          anuncios={estado.anuncios}
          onToggleVisto={handleToggleMaterialVisto}
          onCrearModulo={(datos) => handleCrearModulo(cursoActivo.id, datos)}
          onEditarModulo={handleEditarModulo}
          onReordenarModulo={(modId, dir) =>
            handleReordenarModulo(cursoActivo.id, modId, dir)
          }
          onToggleOcultoModulo={handleToggleOcultoModulo}
          onEliminarModulo={handleEliminarModulo}
          onAgregarMaterial={handleAgregarMaterial}
          onEliminarMaterial={handleEliminarMaterial}
          onEntregarEstudiante={handleEntregarEstudiante}
          onCrearTarea={(datos) => handleCrearTarea(cursoActivo.id, datos)}
          onCalificarEntrega={handleCalificarEntrega}
          onPublicarAnuncioCurso={(datos) =>
            handlePublicarAnuncio({ cursoId: cursoActivo.id, ...datos })
          }
        />
      ) : ruta.vista === 'cursos' ? (
        <CursosView
          rol={rol}
          cursos={estado.cursos}
          estudiantes={estado.estudiantes}
          actividadesBase={estado.actividadesBase}
          entregas={estado.entregas}
          modulos={estado.modulos}
          resumenPorCurso={resumenEstudiante.resumenPorCurso}
          porCalificar={entregasPorCalificar}
          onAbrirCurso={abrirCurso}
        />
      ) : ruta.vista === 'tareas' && rol === 'estudiante' ? (
        <TareasView
          cursos={estado.cursos}
          actividades={actividadesEstudiante}
          onEntregarActividad={handleEntregarEstudiante}
          onAbrirCurso={abrirCurso}
        />
      ) : ruta.vista === 'notas' && rol === 'estudiante' ? (
        <NotasView resumen={resumenEstudiante} onAbrirCurso={abrirCurso} />
      ) : ruta.vista === 'por-calificar' && rol === 'profesor' ? (
        <PorCalificarView
          cursos={estado.cursos}
          elementos={entregasPorCalificar}
          onCalificar={(act, estId, pts, ret) =>
            handleCalificarEntrega(act, estId, pts, ret)
          }
          onAbrirCurso={abrirCurso}
        />
      ) : ruta.vista === 'anuncios' ? (
        <AnunciosView
          rol={rol}
          cursos={estado.cursos}
          anuncios={estado.anuncios}
          onPublicarAnuncio={handlePublicarAnuncio}
          onAbrirCurso={abrirCurso}
        />
      ) : ruta.vista === 'perfil' ? (
        <PerfilView
          rol={rol}
          estudiante={ESTUDIANTE_ACTUAL}
          profesor={PROFESOR_ACTUAL}
          resumenEstudiante={resumenEstudiante}
          cursosCount={estado.cursos.length}
          estudiantesCount={estado.estudiantes.length}
          porCalificarCount={entregasPorCalificar.length}
          onRestablecerDatos={handleRestablecerDatos}
        />
      ) : (
        <InicioView
          rol={rol}
          estudiante={ESTUDIANTE_ACTUAL}
          profesor={PROFESOR_ACTUAL}
          cursos={estado.cursos}
          estudiantes={estado.estudiantes}
          actividadesBase={estado.actividadesBase}
          entregas={estado.entregas}
          actividadesEstudiante={actividadesEstudiante}
          onAbrirCurso={abrirCurso}
        />
      )}
    </SidebarLayout>
  );
}
