/**
 * Cache de reglas precompiladas.
 *
 * Almacena expresiones regulares compiladas para evitar
 * recompilación en cada evaluación. Mejora rendimiento significativamente.
 */

/** Cache global de regex precompiladas. */
const cacheRegex = new Map<string, RegExp>()

/** Límite máximo de entradas en el cache. */
const LIMITE_CACHE = 1000

/**
 * Obtiene o compila una expresión regular.
 *
 * @param patron - Patrón regex como string.
 * @param banderas - Bandera regex (gi, g, i, etc.).
 * @returns RegExp compilada.
 */
export function obtenerRegexCacheada(patron: string, banderas: string = 'gi'): RegExp {
  const clave = `${patron}:::${banderas}`
  const existente = cacheRegex.get(clave)
  if (existente) return existente

  // Limpiar cache si excede límite
  if (cacheRegex.size >= LIMITE_CACHE) {
    const primerasClaves = Array.from(cacheRegex.keys()).slice(0, Math.floor(LIMITE_CACHE / 2))
    for (const k of primerasClaves) {
      cacheRegex.delete(k)
    }
  }

  const regex = new RegExp(patron, banderas)
  cacheRegex.set(clave, regex)
  return regex
}

/**
 * Limpia el cache de regex.
 */
export function limpiarCacheRegex(): void {
  cacheRegex.clear()
}

/**
 * Retorna estadísticas del cache.
 */
export function estadisticasCacheRegex(): { entradas: number; limite: number } {
  return {
    entradas: cacheRegex.size,
    limite: LIMITE_CACHE,
  }
}
