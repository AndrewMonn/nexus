/**
 * Tipos compartidos para todo el sistema NEXUS_WRITE.
 *
 * Estos tipos definen el contrato entre el motor de análisis (server-side)
 * y la interfaz de usuario (client-side). Cada módulo de análisis produce
 * sugerencias de este tipo, y la UI las consume directamente.
 */

// ─── Tipos Legacy (compatibilidad con UI existente) ─────────────────

/** Una sugerencia individual generada por el motor de análisis. */
export interface Sugerencia {
  /** Identificador único de la sugerencia (generado por el módulo que la crea). */
  id: string
  /** Categoría de la sugerencia: ortografía, sintaxis o estilo. */
  tipo: 'ortografia' | 'sintaxis' | 'estilo'
  /** Nivel de impacto: alta (corrección necesaria), media (recomendable), baja (opcional). */
  severidad: 'baja' | 'media' | 'alta'
  /** Fragmento original del texto que contiene el error. */
  textoOriginal: string
  /** Texto propuesto como corrección. Solo contenido reemplazable, nunca texto completo. */
  textoCorregido: string
  /** Explicación pedagógica del porqué de la corrección, escrita en tono accesible. */
  justificacion: string
  /** Posición del fragmento original dentro del texto completo (índices de carácter). */
  posicion: { inicio: number; fin: number }
}

/** Representa un paso individual del proceso de análisis visualizado en la superposición. */
export interface PasoAnalisis {
  /** Clave interna del paso (usada como key en React). */
  id: string
  /** Texto mostrado al usuario durante el procesamiento. */
  nombre: string
  /** Estado actual del paso en la animación de progreso. */
  estado: 'pendiente' | 'procesando' | 'completado'
}

/**
 * Modos de revisión disponibles.
 * - `consciente`: el usuario revisa cada sugerencia de forma individual.
 * - `fluido`: las correcciones ortográficas se aplican automáticamente.
 */
export type ModoRevision = 'consciente' | 'fluido'

/** Extrae el tipo de sugerencia del campo `tipo` de `Sugerencia`. */
export type TipoSugerencia = Sugerencia['tipo']

/** Configuración visual de un tipo de sugerencia (colores, iconos, etiquetas). */
export interface ConfiguracionTipo {
  /** Texto mostrado en la UI para este tipo. */
  etiqueta: string
  /** Clase de Tailwind para el color de fondo. */
  color: string
  /** Nombre del icono Lucide asociado. */
  icono: string
}

/** Resultado completo retornado por el endpoint de análisis. */
export interface ResultadoAnalisis {
  /** Lista de sugerencias generadas por todos los módulos. */
  sugerencias: Sugerencia[]
  /** Texto original que fue analizado (sin modificaciones). */
  textoAnalizado: string
  /** Texto completo con todas las correcciones aplicadas (back-to-front). */
  textoCorregido: string
}

/** Estructura del cuerpo de la petición POST al endpoint `/api/analizar`. */
export interface PeticionAnalisis {
  /** Texto a analizar. */
  texto: string
  /** Modo de revisión seleccionado por el usuario. */
  modo: ModoRevision
}

// ─── Tipos del Nuevo Motor (Fase 2+) ───────────────────────────────

export type { Documento, Oracion, Token } from './documento'
export type {
  Regla,
  CategoriaRegla,
  SeveridadRegla,
  TipoPatron,
  CondicionRegla,
  EjemploRegla,
  CorreccionRegla,
} from './regla'
export type { Explicacion } from './explicacion'
export type { Diagnostico, ResultadoAnalisisMotor, EstadisticasAnalisis } from './resultado'
