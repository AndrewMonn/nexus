/**
 * Tipos para resultados del motor de análisis.
 *
 * Estos tipos definen la salida del motor: diagnósticos individuales
 * y el resultado consolidado del análisis completo.
 */

import type { Sugerencia } from './index'

/** Diagnóstico individual generado por una regla. */
export interface Diagnostico {
  /** Identificador único del diagnóstico. */
  id: string
  /** ID de la regla que generó el diagnóstico. */
  reglaId: string
  /** Categoría de la regla (ortografia, gramatica, etc.). */
  categoria: import('./regla').CategoriaRegla
  /** Severidad del diagnóstico. */
  severidad: 'baja' | 'media' | 'alta'
  /** Fragmento original del texto. */
  textoOriginal: string
  /** Texto propuesto como corrección. */
  textoCorregido: string
  /** Posición del fragmento en el texto. */
  posicion: { inicio: number; fin: number }
  /** ID de la explicación asociada. */
  explicacionId: string
  /** Mensaje descriptivo del diagnóstico. */
  mensaje: string
  /** Prioridad de la regla que generó el diagnóstico (mayor = más importante). */
  prioridadRegla: number
}

/** Resultado consolidado del análisis de un documento. */
export interface ResultadoAnalisisMotor {
  /** Diagnósticos generados por el motor. */
  diagnosticos: Diagnostico[]
  /** Sugerencias formateadas para la UI (compatibilidad con Sugerencia existente). */
  sugerencias: Sugerencia[]
  /** Texto original analizado. */
  textoAnalizado: string
  /** Texto con todas las correcciones aplicadas. */
  textoCorregido: string
  /** Tiempo de procesamiento en milisegundos. */
  tiempoProcesamiento: number
  /** Número de reglas ejecutadas. */
  reglasEjecutadas: number
  /** Número de reglas que encontraron coincidencias. */
  reglasActivas: number
}

/** Estadísticas del análisis. */
export interface EstadisticasAnalisis {
  /** Total de oraciones analizadas. */
  oraciones: number
  /** Total de tokens analizados. */
  tokens: number
  /** Total de diagnósticos generados. */
  diagnosticos: number
  /** Diagnósticos por categoría. */
  porCategoria: Record<string, number>
  /** Diagnósticos por severidad. */
  porSeveridad: Record<string, number>
}
