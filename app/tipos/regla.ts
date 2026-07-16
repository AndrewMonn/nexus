/**
 * Tipos para reglas lingüísticas externas.
 *
 * Estas reglas viven fuera del código en recursos/reglas/.
 * El motor únicamente las interpreta, nunca las contiene.
 */

/** Categoría de una regla lingüística. */
export type CategoriaRegla =
  | 'ortografia'
  | 'gramatica'
  | 'sintaxis'
  | 'puntuacion'
  | 'estilo'
  | 'regionalismos'

/** Severidad de una regla. */
export type SeveridadRegla = 'baja' | 'media' | 'alta'

/** Tipo de patrón de una regla. */
export type TipoPatron = 'regex' | 'lista' | 'diccionario' | 'contexto' | 'procedural'

/** Condición adicional para la aplicación de una regla. */
export interface CondicionRegla {
  /** Tipo de condición. */
  tipo: 'contexto' | 'exclusion' | 'obligatorio' | 'opcional'
  /** Descripción de la condición. */
  descripcion: string
  /** Parámetros de la condición (depende del tipo). */
  parametros?: Record<string, unknown>
}

/** Ejemplo de una regla (caso correcto e incorrecto). */
export interface EjemploRegla {
  /** Texto con el error. */
  incorrecto: string
  /** Texto corregido. */
  correcto: string
  /** Descripción del ejemplo. */
  descripcion?: string
}

/** Corrección propuesta por una regla. */
export interface CorreccionRegla {
  /** Texto de reemplazo (puede usar $1, $2, etc. para backreferences). */
  reemplazo: string
  /** Descripción de la corrección. */
  descripcion?: string
}

/** Regla lingüística completa. */
export interface Regla {
  /** Identificador único de la regla. */
  id: string
  /** Categoría de la regla. */
  categoria: CategoriaRegla
  /** Prioridad de ejecución (mayor = se ejecuta primero). */
  prioridad: number
  /** Tipo de patrón que usa la regla. */
  tipo: TipoPatron
  /** Patrón de detección (regex string, lista de palabras, etc.). */
  patron: string
  /** Banderas del regex (si tipo es regex). */
  banderasRegex?: string
  /** Condiciones adicionales para aplicar la regla. */
  condiciones?: CondicionRegla[]
  /** Mensaje que se muestra al usuario. */
  mensaje: string
  /** ID de la explicación asociada. */
  explicacionId: string
  /** Ejemplos de la regla. */
  ejemplos?: EjemploRegla[]
  /** Correcciones propuestas. */
  correcciones?: CorreccionRegla[]
  /** Mapa de grupos de captura a correcciones. Si se define, el grupo marcado como true usa la corrección del mismo índice. */
  gruposCorreccion?: boolean[]
  /** Si la regla está habilitada. */
  habilitada: boolean
  /** Descripción de la regla (para desarrolladores). */
  descripcion?: string
}
