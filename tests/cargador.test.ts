import { describe, it, expect, beforeEach } from 'vitest'
import { cargarRecursos, reiniciarCache } from '@/app/motor/cargador'

describe('Cargador de recursos', () => {
  beforeEach(() => {
    reiniciarCache()
  })

  it('debe cargar reglas y explicaciones', () => {
    const registro = cargarRecursos()
    expect(registro.totalReglas).toBeGreaterThan(0)
    expect(registro.totalExplicaciones).toBeGreaterThan(0)
  })

  it('debe tener reglas por categoría', () => {
    const registro = cargarRecursos()
    expect(registro.porCategoria.size).toBeGreaterThan(0)
  })

  it('debe ordenar reglas por prioridad', () => {
    const registro = cargarRecursos()
    for (let i = 1; i < registro.porPrioridad.length; i++) {
      expect(registro.porPrioridad[i].prioridad).toBeLessThanOrEqual(
        registro.porPrioridad[i - 1].prioridad
      )
    }
  })

  it('debe validar reglas correctamente', () => {
    const registro = cargarRecursos()
    for (const regla of registro.reglas.values()) {
      expect(regla.id).toBeDefined()
      expect(regla.categoria).toBeDefined()
      expect(regla.prioridad).toBeGreaterThan(0)
      expect(['regex', 'lista', 'diccionario', 'contexto']).toContain(regla.tipo)
    }
  })

  it('debe cachear resultados', () => {
    const registro1 = cargarRecursos()
    const registro2 = cargarRecursos()
    expect(registro1).toBe(registro2)
  })

  it('debe reiniciar cache correctamente', () => {
    const registro1 = cargarRecursos()
    reiniciarCache()
    const registro2 = cargarRecursos()
    expect(registro1).not.toBe(registro2)
  })
})
