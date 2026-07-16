/**
 * Módulo de diccionario ortográfico.
 *
 * Envuelve `nspell` (spell checker compatible con Hunspell) y el
 * diccionario español (`dictionary-es`) para verificar si una palabra
 * existe en español estándar y generar alternativas de corrección.
 *
 * La inicialización es lazy: solo carga el diccionario (~860KB) la
 * primera vez que se llama a `inicializarDiccionario()`. Después de
 * eso, las operaciones de verificación y sugerencias son síncronas.
 */

import nspell from 'nspell'

/** Instancia del verificador ortográfico. Null hasta que se inicialice. */
let verificador: ReturnType<typeof nspell> | null = null

/** Promesa de inicialización compartida para evitar múltiples cargas. */
let inicializando: Promise<void> | null = null

/**
 * Inicializa el verificador con el diccionario español.
 * Es idempotente: si ya está inicializado, retorna inmediatamente.
 * Si otra llamada ya empezó a inicializar, reutiliza esa promesa.
 */
export async function inicializarDiccionario(): Promise<void> {
  if (verificador) return
  if (inicializando) return inicializando

  inicializando = (async () => {
    const { default: diccionario } = await import('dictionary-es')
    verificador = nspell(diccionario)
  })()

  return inicializando
}

/**
 * Verifica si una palabra está en el diccionario español.
 * SÍNCRONO: requiere que `inicializarDiccionario()` haya sido llamado antes.
 */
export function esPalabraCorrecta(palabra: string): boolean {
  return verificador!.correct(palabra)
}

/**
 * Genera sugerencias de corrección para una palabra incorrecta.
 * SÍNCRONO: requiere que `inicializarDiccionario()` haya sido llamado antes.
 */
export function obtenerSugerencias(palabra: string): string[] {
  return verificador!.suggest(palabra)
}
