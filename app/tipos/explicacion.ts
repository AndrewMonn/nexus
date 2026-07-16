/**
 * Tipos para explicaciones pedagógicas.
 *
 * Las explicaciones viven fuera del código en recursos/explicaciones/.
 * Cada sugerencia referencia una explicación por su ID.
 */

/** Explicación pedagógica de una corrección. */
export interface Explicacion {
  /** Identificador único de la explicación. */
  id: string
  /** Título de la explicación. */
  titulo: string
  /** Descripción detallada de la corrección. */
  descripcion: string
  /** Fundamento lingüístico de la corrección. */
  fundamento: string
  /** Ejemplo de uso incorrecto. */
  ejemploIncorrecto: string
  /** Ejemplo de uso correcto. */
  ejemploCorrecto: string
  /** Referencia normativa (RAE, manual de estilo, etc.). */
  referencia?: string
  /** Categoría de la explicación (para indexación). */
  categoria?: string
}
