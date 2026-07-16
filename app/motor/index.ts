/**
 * Motor de análisis NEXUS_WRITE.
 *
 * Este módulo contiene la lógica de ejecución del motor.
 * El motor carga, valida y ejecuta reglas externas.
 * Nunca contiene conocimiento lingüístico propio.
 *
 * Flujo:
 * 1. Cargar reglas desde recursos/
 * 2. Tokenizar y segmentar el documento
 * 3. Ejecutar reglas contra los tokens
 * 4. Generar diagnósticos
 * 5. Solicitar explicaciones
 * 6. Retornar resultado consolidado
 */

export type { ResultadoAnalisisMotor, EstadisticasAnalisis } from '../tipos/resultado'
export type { Diagnostico } from '../tipos/resultado'
export { cargarRecursos, obtenerReglasPorCategoria, obtenerExplicacion, reiniciarCache } from './cargador'
export type { RegistroReglas, ErrorCarga } from './cargador'
export { evaluarReglas, evaluarReglasPorCategoria } from './evaluador'
export { segmentarEnOraciones, tokenizarTexto } from './tokenizador'
export {
  priorizarDiagnosticos,
  eliminarDuplicados,
  resolverConflictos,
  ordenarPorPrioridad,
  formatearComoSugerencia,
  construirTextoCorregido,
} from './priorizador'
export {
  vincularExplicaciones,
  obtenerExplicacionParaDiagnostico,
  verificarIntegridadExplicaciones,
} from './explicaciones'
export type { DiagnosticoConExplicacion, ResultadoExplicaciones } from './explicaciones'
