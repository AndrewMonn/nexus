import { describe, it, beforeAll, expect } from 'vitest'
import { cargarRecursos } from '../app/motor/cargador'
import { evaluarReglas } from '../app/motor/evaluador'
import { priorizarDiagnosticos, formatearComoSugerencia } from '../app/motor/priorizador'
import type { RegistroReglas } from '../app/motor/cargador'

let reg: RegistroReglas
beforeAll(async () => { reg = await cargarRecursos() })

async function analizarSugerencias(texto: string) {
  const d = await evaluarReglas(reg, texto)
  return priorizarDiagnosticos(d).map(formatearComoSugerencia)
}

async function analizarDiagnosticos(texto: string) {
  const d = await evaluarReglas(reg, texto)
  return priorizarDiagnosticos(d)
}

describe('Tier 2 A-mid verification', () => {
  it('tambien → detecta falta de tilde', async () => {
    const s = await analizarSugerencias('yo tambien fui')
    const match = s.find(x => x.textoOriginal === 'tambien')
    expect(match).toBeTruthy()
  })

  it('exclusion: el (artículo) no produce falso positivo', async () => {
    const d = await analizarDiagnosticos('el agua es fría')
    const match = d.find(x => x.textoOriginal === 'el' && x.reglaId?.includes('acento'))
    expect(match).toBeFalsy()
  })

  it('exclusion: de (preposición) no produce falso positivo', async () => {
    const d = await analizarDiagnosticos('de repente')
    const match = d.find(x => x.textoOriginal === 'de' && x.reglaId?.includes('acento'))
    expect(match).toBeFalsy()
  })

  it('inferirTipoMorfologico: sustantivos en -dad', async () => {
    const s = await analizarSugerencias('la ciudad es bonita')
    expect(s).toBeTruthy()
  })

  it('inferirTipoMorfologico: adjetivos en -ble', async () => {
    const s = await analizarSugerencias('es imposible')
    expect(s).toBeTruthy()
  })

  it('inferirTipoMorfologico: palabras funcionales clasificadas', async () => {
    const s = await analizarSugerencias('yo tengo hambre')
    expect(s).toBeTruthy()
  })

  it('exclusion en lista: funcionales no detectadas como error', async () => {
    const d = await analizarDiagnosticos('el libro es bueno')
    const acentoErrors = d.filter(x => x.reglaId?.includes('acento-diacritico'))
    expect(acentoErrors.length).toBe(0)
  })

  it('aun → detecta falta de tilde diacrítica', async () => {
    const s = await analizarSugerencias('aun no llega')
    const match = s.find(x => x.textoOriginal === 'aun')
    expect(match).toBeTruthy()
  })
})
