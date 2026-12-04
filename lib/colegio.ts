export interface ConfiguracionColegio {
  nombre: string;
  nombreCorto: string;
  logo: string;
  ciudad: string;
  dominioCorreo: string;
  cicloLectivo: number;
}

export const PLATAFORMA = {
  nombre: 'Kairos',
  bienvenida: 'Bienvenidos a Kairos',
  subtitulo: 'Una plataforma para facilitar el aprendizaje.',
} as const;

/**
 * Configuración centralizada del establecimiento educativo.
 * Para adaptar Kairos a otro colegio basta con actualizar este archivo
 * y reemplazar public/logo-colegio.png.
 */
export const COLEGIO: ConfiguracionColegio = {
  nombre: 'Colegio Cristiano Tecnológico Guerrero',
  nombreCorto: 'Colegio Guerrero',
  logo: './logo-colegio.png',
  ciudad: 'Chimaltenango',
  dominioCorreo: 'colegioguerrero.edu.gt',
  cicloLectivo: 2026,
};
