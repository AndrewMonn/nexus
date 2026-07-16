/**
 * Priorizador y deduplicador de diagnósticos.
 *
 * Elimina diagnósticos duplicados, detecta conflictos entre reglas,
 * y ordena los resultados por severidad y posición.
 *
 * El orden de las reglas de entrada importa: diagnósticos que llegan
 * primero tienen prioridad en caso de empate.
 */

import type { Diagnostico, Sugerencia, CategoriaRegla } from '@/app/tipos'

/** Mapa de prioridad numérica para cada nivel de severidad. */
const PRIORIDAD_SEVERIDAD: Record<Diagnostico['severidad'], number> = {
  alta: 3,
  media: 2,
  baja: 1,
}

/**
 * Genera una clave de deduplicación para un diagnóstico.
 *
 * Dos diagnósticos se consideran duplicados si comparten:
 * - Misma posición de inicio
 * - Mismo texto original
 * - Misma categoría (inferida del reglaId)
 */
function generarClaveDedup(d: Diagnostico): string {
  return `${d.posicion.inicio}-${d.textoOriginal}-${d.categoria}`
}

/**
 * Elimina diagnósticos duplicados.
 *
 * Prioridad de resolución:
 * 1. Severidad más alta gana
 * 2. En empate, prioridad de regla más alta gana
 * 3. En empate, el primero en llegar gana
 *
 * @param diagnosticos - Array de diagnósticos crudos.
 * @returns Array sin duplicados.
 */
export function eliminarDuplicados(diagnosticos: Diagnostico[]): Diagnostico[] {
  const mapa = new Map<string, Diagnostico>()

  for (const d of diagnosticos) {
    const clave = generarClaveDedup(d)
    const existente = mapa.get(clave)

    if (!existente) {
      mapa.set(clave, d)
      continue
    }

    const diffSeveridad = PRIORIDAD_SEVERIDAD[d.severidad] - PRIORIDAD_SEVERIDAD[existente.severidad]
    if (diffSeveridad > 0) {
      mapa.set(clave, d)
    } else if (diffSeveridad === 0 && d.prioridadRegla > existente.prioridadRegla) {
      mapa.set(clave, d)
    }
  }

  return Array.from(mapa.values())
}

/**
 * Detecta conflictos entre diagnósticos.
 *
 * Un conflicto ocurre cuando dos diagnósticos apuntan al mismo
 * rango de caracteres pero proponen correcciones diferentes.
 *
 * @param diagnosticos - Array de diagnósticos sin duplicados.
 * @returns Array de diagnósticos resueltos (conflicto resuelto = más prioridad gana).
 */
export function resolverConflictos(diagnosticos: Diagnostico[]): Diagnostico[] {
  const ordenados = [...diagnosticos].sort((a, b) => {
    const diffInicio = a.posicion.inicio - b.posicion.inicio
    if (diffInicio !== 0) return diffInicio
    const diffSeveridad = PRIORIDAD_SEVERIDAD[b.severidad] - PRIORIDAD_SEVERIDAD[a.severidad]
    if (diffSeveridad !== 0) return diffSeveridad
    return b.prioridadRegla - a.prioridadRegla
  })

  const resultado: Diagnostico[] = []
  const ultimaPosicionPorCategoria = new Map<string, number>()

  for (const d of ordenados) {
    const ultimoFin = ultimaPosicionPorCategoria.get(d.categoria) ?? -1
    if (d.posicion.inicio >= ultimoFin) {
      resultado.push(d)
      ultimaPosicionPorCategoria.set(d.categoria, d.posicion.fin)
    }
  }

  return resultado
}

/**
 * Ordena diagnósticos por severidad (alta primero) y luego por posición.
 *
 * @param diagnosticos - Array de diagnósticos.
 * @returns Array ordenado.
 */
export function ordenarPorPrioridad(diagnosticos: Diagnostico[]): Diagnostico[] {
  return [...diagnosticos].sort((a, b) => {
    const diffSeveridad = PRIORIDAD_SEVERIDAD[b.severidad] - PRIORIDAD_SEVERIDAD[a.severidad]
    if (diffSeveridad !== 0) return diffSeveridad
    return a.posicion.inicio - b.posicion.inicio
  })
}

/**
 * Pipeline completo de priorización: dedup → resolver conflictos → ordenar.
 *
 * @param diagnosticos - Diagnósticos crudos del evaluador.
 * @returns Diagnósticos limpios, resueltos y ordenados.
 */
export function priorizarDiagnosticos(diagnosticos: Diagnostico[]): Diagnostico[] {
  const sinDuplicados = eliminarDuplicados(diagnosticos)
  const sinConflictos = resolverConflictos(sinDuplicados)
  return ordenarPorPrioridad(sinConflictos)
}

/** Mapea categoría de regla a tipo de sugerencia para la UI. */
function mapearCategoriaATipo(categoria: CategoriaRegla): Sugerencia['tipo'] {
  switch (categoria) {
    case 'estilo': return 'estilo'
    case 'gramatica':
    case 'sintaxis':
    case 'puntuacion': return 'sintaxis'
    case 'ortografia':
    case 'regionalismos':
    default: return 'ortografia'
  }
}

/**
 * Formatea un diagnóstico como Sugerencia para la UI.
 *
 * Agrega prefijos visuales según severidad y mantiene compatibilidad
 * con la interfaz existente de Sugerencia.
 *
 * @param d - Diagnóstico del motor.
 * @returns Sugerencia compatible con la UI.
 */
export function formatearComoSugerencia(d: Diagnostico): Sugerencia {
  const prefijo = d.severidad === 'alta'
    ? '⚠️ Corrección recomendada: '
    : d.severidad === 'media'
      ? '💡 Sugerencia: '
      : '📝 Opcional: '

  return {
    id: d.id,
    tipo: mapearCategoriaATipo(d.categoria),
    severidad: d.severidad,
    textoOriginal: d.textoOriginal,
    textoCorregido: d.textoCorregido,
    justificacion: prefijo + d.mensaje,
    posicion: d.posicion,
  }
}

/**
 * Construye el texto corregido aplicando todas las correcciones.
 *
 * Aplica de atrás hacia adelante para que los offsets no se desfasen.
 * Verifica que el fragmento actual coincida con el original antes de reemplazar.
 *
 * @param textoOriginal - Texto sin modificar.
 * @param diagnosticos - Diagnósticos con correcciones.
 * @returns Texto con todas las correcciones aplicadas.
 */
export function construirTextoCorregido(
  textoOriginal: string,
  diagnosticos: Diagnostico[]
): string {
  const corregibles = diagnosticos
    .filter(d =>
      d.textoCorregido &&
      d.textoCorregido !== d.textoOriginal &&
      d.posicion.inicio >= 0 &&
      d.posicion.inicio < textoOriginal.length &&
      d.posicion.fin <= textoOriginal.length &&
      d.posicion.inicio < d.posicion.fin
    )
    .sort((a, b) => b.posicion.inicio - a.posicion.inicio)

  let texto = textoOriginal
  const posicionesAplicadas: Array<{ inicio: number; fin: number }> = []

  for (const d of corregibles) {
    const solapada = posicionesAplicadas.some(
      p => d.posicion.inicio < p.fin && d.posicion.fin > p.inicio
    )
    if (solapada) continue

    const fragmentoActual = texto.substring(d.posicion.inicio, d.posicion.fin)
    if (fragmentoActual !== d.textoOriginal) continue

    const antes = texto.substring(0, d.posicion.inicio)
    const despues = texto.substring(d.posicion.fin)
    texto = antes + d.textoCorregido + despues
    posicionesAplicadas.push(d.posicion)
  }

  return texto
}
