import { describe, it, expect } from 'vitest'
import { cargarRecursos } from '@/app/motor/cargador'
import { evaluarReglas } from '@/app/motor/evaluador'
import { priorizarDiagnosticos, formatearComoSugerencia } from '@/app/motor/priorizador'
import { vincularExplicaciones } from '@/app/motor/explicaciones'

describe('Pipeline completo v2', () => {
  const registro = cargarRecursos()

  it('carga todas las reglas y explicaciones', () => {
    expect(registro.totalReglas).toBeGreaterThanOrEqual(5)
    expect(registro.totalExplicaciones).toBeGreaterThanOrEqual(6)
    expect(registro.totalErrores).toBe(0)
  })

  it('detecta contracción "de el" → "del"', async () => {
    const texto = 'Voy de el mercado hoy.'
    const diagnosticos = await evaluarReglas(registro, texto)
    const contracciones = diagnosticos.filter(d => d.reglaId === 'ortografia-contracciones')
    expect(contracciones.length).toBeGreaterThanOrEqual(1)
    expect(contracciones[0].textoCorregido).toBe('del')
  })

  it('detecta contracción "a el" → "al"', async () => {
    const texto = 'Fue a el cine ayer.'
    const diagnosticos = await evaluarReglas(registro, texto)
    const contracciones = diagnosticos.filter(d => d.reglaId === 'ortografia-contracciones')
    expect(contracciones.length).toBeGreaterThanOrEqual(1)
    const aEl = contracciones.find(d => d.textoOriginal.includes('a el'))
    expect(aEl).toBeDefined()
    expect(aEl!.textoCorregido).toContain('al')
  })

  it('pipeline completo: texto → sugerencias formateadas', async () => {
    const texto = 'Voy de el mercado y compré de el pan.'
    const diagnosticos = await evaluarReglas(registro, texto)
    const finales = priorizarDiagnosticos(diagnosticos)
    const sugerencias = finales.map(formatearComoSugerencia)
    expect(sugerencias.length).toBeGreaterThanOrEqual(1)
    for (const s of sugerencias) {
      expect(s.id).toBeTruthy()
      expect(s.tipo).toBeTruthy()
      expect(s.textoOriginal).toBeTruthy()
      expect(s.posicion).toBeDefined()
    }
  })

  it('pipeline completo con explicaciones vinculadas', async () => {
    const texto = 'Fue a el cine.'
    const diagnosticos = await evaluarReglas(registro, texto)
    const finales = priorizarDiagnosticos(diagnosticos)
    const resultado = vincularExplicaciones(finales, registro)
    expect(resultado.totalConExplicacion).toBeGreaterThanOrEqual(1)
  })

  it('no produce falsos positivos en texto limpio', async () => {
    const texto = 'El informe final está en la mesa.'
    const diagnosticos = await evaluarReglas(registro, texto)
    const finales = priorizarDiagnosticos(diagnosticos)
    const contraccionesFalsas = finales.filter(
      d => d.reglaId === 'ortografia-contracciones'
    )
    expect(contraccionesFalsas.length).toBe(0)
  })
})
