/**
 * Tokenizador de texto.
 *
 * Segmenta un texto en oraciones y tokens (palabras + puntuación).
 * Utilizado por el motor de reglas para procesar el documento
 * de forma estructurada.
 */

import type { Oracion, Token } from '@/app/tipos'

/** Patrones de delimitación de oraciones en español. */
const DELIMITADOR_ORACIONES = /(?<=[.!?;])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/g

/** Patrones de tokens: palabras (incluye guiones y apóstrofes) y puntuación. */
const PATRON_TOKENS = /(\p{L}+(?:['-]\p{L}+)*)|([^\p{L}\s])/gu

/** Caracteres de puntuación. */
const ES_PUNTUACION = /^[^\p{L}\s]$/u

/** Tipos de token morfológico aproximados por terminación. */
function inferirTipoMorfologico(palabra: string): string | undefined {
  const lower = palabra.toLowerCase()

  if (lower.endsWith('mente')) return 'adverbio'
  if (lower.endsWith('ción') || lower.endsWith('sión')) return 'sustantivo'
  if (lower.endsWith('dad') || lower.endsWith('umbre') || lower.endsWith('tad')) return 'sustantivo'
  if (lower.endsWith('oso') || lower.endsWith('osa')) return 'adjetivo'
  if (lower.endsWith('ble') || lower.endsWith('ivo') || lower.endsWith('iva')) return 'adjetivo'
  if (lower.endsWith('ísimo') || lower.endsWith('ísima')) return 'adjetivo_superlativo'
  if (lower.endsWith('ando') || lower.endsWith('iendo')) return 'gerundio'
  if (lower.endsWith('ado') || lower.endsWith('ido')) return 'participio'
  if (lower.endsWith('ar') || lower.endsWith('er') || lower.endsWith('ir')) return 'verbo_infinitivo'
  if (lower.endsWith('ó') || lower.endsWith('é') || lower.endsWith('ó')) return 'verbo_conjugado'

  const FUNCIONALES = new Set([
    'el','la','los','las','un','una','unos','unas',
    'de','del','en','a','al','por','para','con','sin','sobre','entre',
    'que','y','o','ni','pero','sino','aunque','porque','como',
    'yo','tú','él','ella','nosotros','usted','ustedes','ellos','ellas',
    'me','te','se','nos','les','mi','tu','su','mis','tus','sus',
    'este','esta','estos','estas','ese','esa','esos','esas',
    'qué','quién','cuál','dónde','cómo','cuánto',
  ])
  if (FUNCIONALES.has(lower)) return 'funcional'

  return undefined
}

/**
 * Tokeniza una oración individual en tokens.
 *
 * @param texto - Texto de la oración.
 * @param offsetGlobal - Desplazamiento global de la oración en el texto completo.
 * @returns Array de tokens con posiciones absolutas.
 */
function tokenizarOracion(texto: string, offsetGlobal: number): Token[] {
  const tokens: Token[] = []
  let coincidencia: RegExpExecArray | null

  PATRON_TOKENS.lastIndex = 0
  while ((coincidencia = PATRON_TOKENS.exec(texto)) !== null) {
    const textoToken = coincidencia[1] || coincidencia[2]
    if (!textoToken) continue

    const esPuntuacion = ES_PUNTUACION.test(textoToken)
    tokens.push({
      texto: textoToken,
      posicion: {
        inicio: offsetGlobal + coincidencia.index,
        fin: offsetGlobal + coincidencia.index + textoToken.length,
      },
      tipoMorfo: esPuntuacion ? 'puntuacion' : inferirTipoMorfologico(textoToken),
      esPuntuacion,
    })
  }

  return tokens
}

/**
 * Segmenta un texto completo en oraciones con sus tokens.
 *
 * @param texto - Texto completo a segmentar.
 * @returns Array de oraciones con tokens y posiciones absolutas.
 */
export function segmentarEnOraciones(texto: string): Oracion[] {
  if (!texto.trim()) return []

  const fragmentos = texto.split(DELIMITADOR_ORACIONES)
  const oraciones: Oracion[] = []
  let offsetGlobal = 0

  for (let i = 0; i < fragmentos.length; i++) {
    const fragmento = fragmentos[i]
    if (!fragmento.trim()) {
      offsetGlobal += fragmento.length
      continue
    }

    const textoOracion = i < fragmentos.length - 1
      ? fragmento.trimEnd() + ' '
      : fragmento

    const tokens = tokenizarOracion(textoOracion, offsetGlobal)

    oraciones.push({
      texto: textoOracion.trim(),
      posicion: {
        inicio: offsetGlobal,
        fin: offsetGlobal + textoOracion.length,
      },
      tokens,
      indice: oraciones.length,
    })

    offsetGlobal += fragmento.length
  }

  return oraciones
}

/**
 * Tokeniza un texto completo en una lista plana de tokens.
 *
 * @param texto - Texto a tokenizar.
 * @returns Array de tokens con posiciones absolutas.
 */
export function tokenizarTexto(texto: string): Token[] {
  return tokenizarOracion(texto, 0)
}
