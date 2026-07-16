/**
 * Utilidades generales del proyecto.
 *
 * Aquí viven las funciones helper que comparten los componentes UI
 * y los módulos de análisis. La más usada es `cn()` para combinar
 * clases de Tailwind de forma segura.
 */

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Sugerencia } from '@/app/tipos'

/**
 * Combina clases de Tailwind de forma segura, resolviendo conflictos.
 * Usa `clsx` para clases condicionales y `tailwind-merge` para
 * eliminar duplicados (ej: `bg-red-500 bg-blue-500` → `bg-blue-500`).
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Pausa la ejecución durante `ms` milisegundos.
 * Útil para simular latencia de red en el análisis.
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Genera un ID alfanumérico corto (7 caracteres).
 * No es cryptographic — suficiente para keys de React y dedup local.
 */
export function generarId(): string {
  return Math.random().toString(36).substring(2, 9)
}

/**
 * Calcula la posición de una palabra dentro del texto.
 * Usa `indexOf` con offset para manejar palabras que aparecen múltiples veces.
 *
 * @param texto - Texto completo donde buscar.
 * @param busqueda - Fragmento a encontrar.
 * @param desde - Índice desde donde empezar la búsqueda (default: 0).
 * @returns Posición de inicio y fin del fragmento, o {0, 0} si no se encuentra.
 */
export function calcularPosicionEnTexto(
  texto: string,
  busqueda: string,
  desde: number = 0,
): { inicio: number; fin: number } {
  const indice = texto.indexOf(busqueda, desde)
  if (indice === -1) return { inicio: 0, fin: 0 }
  return { inicio: indice, fin: indice + busqueda.length }
}

/**
 * Una coincidencia entre un fragmento del texto y una sugerencia.
 * Se usa para el resaltado inline en el panel de escritura.
 */
export interface Coincidencia {
  /** Posición de inicio del fragmento en el texto. */
  inicio: number
  /** Posición de fin del fragmento en el texto. */
  fin: number
  /** Sugerencia asociada a este fragmento. */
  sugerencia: Sugerencia
}

/**
 * Encuentra todas las posiciones del texto que coinciden con sugerencias activas.
 *
 * Filtra por `idsActivos` (excluye resueltas y preservadas), busca cada
 * `textoOriginal` dentro del texto completo, y elimina solapamientos
 * (si dos sugerencias apuntan al mismo rango, se queda con la primera).
 *
 * @param texto - Texto completo del usuario.
 * @param sugerencias - Todas las sugerencias del análisis.
 * @param idsActivos - IDs de sugerencias que aún no se han resuelto/preservado.
 * @returns Array ordenado de coincidencias sin solapamientos.
 */
export function encontrarCoincidencias(
  texto: string,
  sugerencias: Sugerencia[],
  idsActivos: Set<string>,
): Coincidencia[] {
  const coincidencias: Coincidencia[] = []
  for (const s of sugerencias) {
    if (!idsActivos.has(s.id)) continue
    const idx = texto.indexOf(s.textoOriginal)
    if (idx !== -1) {
      coincidencias.push({ inicio: idx, fin: idx + s.textoOriginal.length, sugerencia: s })
    }
  }
  coincidencias.sort((a, b) => a.inicio - b.inicio)
  const filtradas: Coincidencia[] = []
  let ultimoFin = 0
  for (const c of coincidencias) {
    if (c.inicio >= ultimoFin) {
      filtradas.push(c)
      ultimoFin = c.fin
    }
  }
  return filtradas
}

/** Un fragmento del texto: o es texto plano, o tiene una sugerencia asociada. */
export interface SegmentoTexto {
  /** El texto de este fragmento. */
  texto: string
  /** Sugerencia asociada (null si es texto sin errores). */
  sugerencia: Sugerencia | null
}

/**
 * Divide el texto en segmentos alternados: texto plano y texto con sugerencia.
 *
 * Se usa para renderizar el texto resaltado en el panel de escritura.
 * Cada segmento o es texto normal, o es un fragmento con borde/coloreado
 * según su tipo de sugerencia.
 *
 * @param texto - Texto completo del usuario.
 * @param coincidencias - Coincidencias calculadas por `encontrarCoincidencias`.
 * @returns Array de segmentos listos para renderizar.
 */
export function segmentarTexto(texto: string, coincidencias: Coincidencia[]): SegmentoTexto[] {
  const segmentos: SegmentoTexto[] = []
  let cursor = 0
  for (const c of coincidencias) {
    if (c.inicio > cursor) {
      segmentos.push({ texto: texto.slice(cursor, c.inicio), sugerencia: null })
    }
    segmentos.push({ texto: texto.slice(c.inicio, c.fin), sugerencia: c.sugerencia })
    cursor = c.fin
  }
  if (cursor < texto.length) {
    segmentos.push({ texto: texto.slice(cursor), sugerencia: null })
  }
  return segmentos
}
