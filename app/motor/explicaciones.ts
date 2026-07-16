/**
 * Motor de Explicaciones.
 *
 * Vincula diagnósticos con explicaciones pedagógicas.
 * Las explicaciones viven en recursos/explicaciones/ y se cargan mediante el cargador.
 * Este motor únicamente las enlaza; no contiene conocimiento lingüístico.
 */

import type { Diagnostico } from '../tipos/resultado'
import type { Explicacion } from '../tipos/explicacion'
import type { RegistroReglas } from './cargador'

/** Diagnóstico enriquecido con su explicación. */
export interface DiagnosticoConExplicacion {
  diagnostico: Diagnostico
  explicacion: Explicacion | null
  tieneExplicacion: boolean
}

/** Resultado del enriquecimiento de diagnósticos. */
export interface ResultadoExplicaciones {
  diagnosticosEnriquecidos: DiagnosticoConExplicacion[]
  totalConExplicacion: number
  totalSinExplicacion: number
  explicacionesFaltantes: string[]
}

/**
 * Vincula cada diagnóstico con su explicación correspondiente.
 *
 * @param diagnosticos - Lista de diagnósticos generados por el motor de reglas.
 * @param registro - Registro de recursos que contiene las explicaciones.
 * @returns Resultado con diagnósticos enriquecidos y estadísticas.
 */
export function vincularExplicaciones(
  diagnosticos: Diagnostico[],
  registro: RegistroReglas,
): ResultadoExplicaciones {
  const diagnosticosEnriquecidos: DiagnosticoConExplicacion[] = []
  const explicacionesFaltantes: string[] = []
  let totalConExplicacion = 0
  let totalSinExplicacion = 0

  for (const diagnostico of diagnosticos) {
    const explicacion = registro.explicaciones.get(diagnostico.explicacionId) ?? null
    const tieneExplicacion = explicacion !== null

    diagnosticosEnriquecidos.push({
      diagnostico,
      explicacion,
      tieneExplicacion,
    })

    if (tieneExplicacion) {
      totalConExplicacion++
    } else {
      totalSinExplicacion++
      if (!explicacionesFaltantes.includes(diagnostico.explicacionId)) {
        explicacionesFaltantes.push(diagnostico.explicacionId)
      }
    }
  }

  return {
    diagnosticosEnriquecidos,
    totalConExplicacion,
    totalSinExplicacion,
    explicacionesFaltantes,
  }
}

/**
 * Obtiene la explicación para un diagnóstico específico.
 *
 * @param diagnostico - El diagnóstico a buscar.
 * @param registro - Registro de recursos.
 * @returns La explicación o null si no existe.
 */
export function obtenerExplicacionParaDiagnostico(
  diagnostico: Diagnostico,
  registro: RegistroReglas,
): Explicacion | null {
  return registro.explicaciones.get(diagnostico.explicacionId) ?? null
}

/**
 * Verifica la integridad: todos los diagnósticos tienen explicación válida.
 *
 * @param diagnosticos - Lista de diagnósticos.
 * @param registro - Registro de recursos.
 * @returns IDs de explicaciones faltantes.
 */
export function verificarIntegridadExplicaciones(
  diagnosticos: Diagnostico[],
  registro: RegistroReglas,
): string[] {
  const faltantes: string[] = []
  for (const diagnostico of diagnosticos) {
    if (!registro.explicaciones.has(diagnostico.explicacionId)) {
      if (!faltantes.includes(diagnostico.explicacionId)) {
        faltantes.push(diagnostico.explicacionId)
      }
    }
  }
  return faltantes
}
