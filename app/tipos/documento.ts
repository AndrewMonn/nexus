/**
 * Tipos para la representación de documentos, oraciones y tokens.
 *
 * Estos tipos definen la estructura de entrada del motor de análisis.
 * Un Documento contiene oraciones, las oraciones contienen tokens.
 */

/** Token individual (palabra o signo de puntuación). */
export interface Token {
  /** Texto del token. */
  texto: string
  /** Posición absoluta del token dentro del documento (índices de carácter). */
  posicion: { inicio: number; fin: number }
  /** Tipo morfológico del token (sustantivo, verbo, adjetivo, etc.). */
  tipoMorfo?: string
  /** Si el token es signo de puntuación. */
  esPuntuacion: boolean
}

/** Oración dentro de un documento. */
export interface Oracion {
  /** Texto completo de la oración. */
  texto: string
  /** Posición absoluta de la oración dentro del documento. */
  posicion: { inicio: number; fin: number }
  /** Tokens que componen la oración. */
  tokens: Token[]
  /** Índice de la oración dentro del documento (0-based). */
  indice: number
}

/** Documento completo a analizar. */
export interface Documento {
  /** Identificador único del documento (generado si no se proporciona). */
  id: string
  /** Texto completo del documento. */
  texto: string
  /** Oraciones segmentadas del documento. */
  oraciones: Oracion[]
  /** Metadatos opcionales del documento. */
  metadatos?: {
    /** Autor del documento. */
    autor?: string
    /** Fecha de creación. */
    fechaCreacion?: Date
    /** Idioma del documento. */
    idioma?: string
  }
}
