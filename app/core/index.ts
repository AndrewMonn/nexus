/**
 * Core del motor de análisis NEXUS_WRITE.
 *
 * Este módulo contiene las interfaces y tipos fundamentales
 * que definen el contrato entre el motor y sus componentes.
 *
 * El motor únicamente interpreta recursos externos.
 * Nunca contiene conocimiento lingüístico.
 */

export type {
  Documento,
  Oracion,
  Token,
} from '../tipos/documento'

export type {
  Regla,
  CategoriaRegla,
  SeveridadRegla,
  TipoPatron,
  CondicionRegla,
  EjemploRegla,
  CorreccionRegla,
} from '../tipos/regla'

export type { Explicacion } from '../tipos/explicacion'

export type {
  Diagnostico,
  ResultadoAnalisisMotor,
  EstadisticasAnalisis,
} from '../tipos/resultado'
