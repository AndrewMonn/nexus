import { describe, it, expect, beforeAll } from 'vitest'
import { cargarRecursos } from '../app/motor/cargador'
import { evaluarReglas } from '../app/motor/evaluador'
import { priorizarDiagnosticos, formatearComoSugerencia } from '../app/motor/priorizador'
import type { RegistroReglas } from '../app/motor/cargador'

let registro: RegistroReglas

beforeAll(async () => {
  registro = await cargarRecursos()
})

async function analizar(texto: string) {
  const diagnosticos = await evaluarReglas(registro, texto)
  const priorizados = priorizarDiagnosticos(diagnosticos)
  return priorizados.map(formatearComoSugerencia)
}

describe('FASE 10 — Criterios de aceptación del plan de recuperación', () => {
  it('holaa → hunspell detecta typo', async () => {
    const sugerencias = await analizar('holaa')
    const hunspell = sugerencias.find(s => s.tipo === 'ortografia' && s.textoCorregido === 'hola')
    expect(hunspell).toBeTruthy()
  })

  it('qe → errores-tipograficos detecta', async () => {
    const sugerencias = await analizar('qe no puedo')
    const typo = sugerencias.find(s => s.textoOriginal.toLowerCase() === 'qe')
    expect(typo).toBeTruthy()
    expect(typo!.textoCorregido.toLowerCase()).toBe('que')
  })

  it('tambien → acento-contextual detecta sin tilde', async () => {
    const sugerencias = await analizar('tambien quiero')
    const accent = sugerencias.find(s => s.textoCorregido === 'también')
    expect(accent).toBeTruthy()
  })

  it('el agua → acento-contextual NO falsa positiva (artículo correcto)', async () => {
    const sugerencias = await analizar('el agua es buena')
    const falsoPositivo = sugerencias.find(s =>
      s.textoOriginal === 'el' && s.textoCorregido === 'él'
    )
    expect(falsoPositivo).toBeFalsy()
  })

  it('a el → contracciones detecta', async () => {
    const sugerencias = await analizar('voy a el parque')
    const contraccion = sugerencias.find(s => s.textoOriginal === 'a el')
    expect(contraccion).toBeTruthy()
    expect(contraccion!.textoCorregido).toBe('al')
  })

  it('de el → contracciones detecta', async () => {
    const sugerencias = await analizar('hablo de el tema')
    const contraccion = sugerencias.find(s => s.textoOriginal === 'de el')
    expect(contraccion).toBeTruthy()
    expect(contraccion!.textoCorregido).toBe('del')
  })

  it('yo tiene → concordancia sujeto-verbo', async () => {
    const sugerencias = await analizar('yo tiene hambre')
    const concordancia = sugerencias.find(s => s.textoCorregido.includes('tengo'))
    expect(concordancia).toBeTruthy()
  })

  it('ellos tengo → concordancia sujeto-verbo', async () => {
    const sugerencias = await analizar('ellos tengo hambre')
    const concordancia = sugerencias.find(s => s.textoCorregido.includes('tienen'))
    expect(concordancia).toBeTruthy()
  })

  it('NoMbre → casing detecta mayúsculas intercaladas', async () => {
    const sugerencias = await analizar('NoMbre es importante')
    const casing = sugerencias.find(s => s.textoOriginal === 'NoMbre')
    expect(casing).toBeTruthy()
    expect(casing!.textoCorregido).toBe('Nombre')
  })

  it('Andres → nombres-propios detecta sin tilde', async () => {
    const sugerencias = await analizar('Andres es mi amigo')
    const nombre = sugerencias.find(s => s.textoCorregido === 'Andrés')
    expect(nombre).toBeTruthy()
  })
})

describe('Paridad de signos — incluye comillas', () => {
  it('( sin ) → detecta paréntesis huérfano', async () => {
    const sugerencias = await analizar('Hola (qué tal')
    const paridad = sugerencias.find(s => s.justificacion?.includes('paréntesis'))
    expect(paridad).toBeTruthy()
  })

  it('¿ sin ? → detecta interrogación sin cierre', async () => {
    const sugerencias = await analizar('¿Cómo estás')
    const paridad = sugerencias.find(s =>
      s.justificacion?.includes('cierre') && (s.justificacion?.includes('interrogación') || s.justificacion?.includes('interrogativa'))
    )
    expect(paridad).toBeTruthy()
  })

  it('? sin ¿ → detecta signo de apertura faltante', async () => {
    const sugerencias = await analizar('Cómo estás?')
    const paridad = sugerencias.find(s => s.justificacion?.includes('apertura') && s.textoCorregido?.includes('¿'))
    expect(paridad).toBeTruthy()
  })

  it('« sin » → detecta comillas angulares huérfanas', async () => {
    const sugerencias = await analizar('«Hola mundo')
    const paridad = sugerencias.find(s => s.justificacion?.includes('comillas angulares'))
    expect(paridad).toBeTruthy()
  })

  it('" sin " → detecta comillas rectas huérfanas', async () => {
    const sugerencias = await analizar('Hola \u0022mundo')
    const paridad = sugerencias.find(s => s.justificacion?.includes('apertura correspondiente'))
    expect(paridad).toBeTruthy()
  })

  it(') sin ( → detecta cierre sin apertura', async () => {
    const sugerencias = await analizar('Hola) mundo')
    const paridad = sugerencias.find(s => s.justificacion?.includes('apertura correspondiente'))
    expect(paridad).toBeTruthy()
  })
})

describe('Oraciones largas', () => {
  it('oración > 30 palabras → detecta', async () => {
    const larga = 'El proyecto que habíamos estado desarrollando durante los últimos meses ha sido finalmente aprobado por el comité directivo de la empresa luego de múltiples revisiones y correcciones menores que se realizaron.'
    const sugerencias = await analizar(larga)
    const larga_diag = sugerencias.find(s => s.justificacion?.includes('palabras'))
    expect(larga_diag).toBeTruthy()
  })

  it('oración < 30 palabras → no detecta', async () => {
    const corta = 'El proyecto fue aprobado ayer.'
    const sugerencias = await analizar(corta)
    const larga_diag = sugerencias.find(s => s.justificacion?.includes('palabras'))
    expect(larga_diag).toBeFalsy()
  })
})

describe('Muletillas y redundancias', () => {
  it('pues → muletilla detecta', async () => {
    const sugerencias = await analizar('pues bien vamos')
    const muletilla = sugerencias.find(s => s.textoOriginal.toLowerCase().includes('pues') && s.tipo === 'estilo')
    expect(muletilla).toBeTruthy()
  })

  it('realmente → redundancia detecta', async () => {
    const sugerencias = await analizar('realmente importante')
    const redundancia = sugerencias.find(s => s.textoOriginal.toLowerCase().includes('realmente') && s.tipo === 'estilo')
    expect(redundancia).toBeTruthy()
  })
})
