import { describe, it, expect, beforeEach } from 'vitest'
import { evaluarReglas, evaluarReglasPorCategoria } from '@/app/motor/evaluador'
import { cargarRecursos, reiniciarCache } from '@/app/motor/cargador'

describe('Evaluador de reglas', () => {
  let registro: ReturnType<typeof cargarRecursos>

  beforeEach(() => {
    reiniciarCache()
    registro = cargarRecursos()
  })

  it('debe evaluar reglas contra texto', async () => {
    const texto = 'Esto es un testo de verificación'
    const diagnosticos = await evaluarReglas(registro, texto)
    expect(Array.isArray(diagnosticos)).toBe(true)
  })

  it('debe generar diagnósticos con estructura correcta', async () => {
    const texto = 'Hola mundo'
    const diagnosticos = await evaluarReglas(registro, texto)
    for (const d of diagnosticos) {
      expect(d).toHaveProperty('id')
      expect(d).toHaveProperty('reglaId')
      expect(d).toHaveProperty('categoria')
      expect(d).toHaveProperty('severidad')
      expect(d).toHaveProperty('textoOriginal')
      expect(d).toHaveProperty('textoCorregido')
      expect(d).toHaveProperty('posicion')
      expect(d).toHaveProperty('explicacionId')
      expect(d).toHaveProperty('mensaje')
      expect(['baja', 'media', 'alta']).toContain(d.severidad)
    }
  })

  it('debe evaluar reglas por categoría', async () => {
    const texto = 'Hola mundo'
    const diagnosticos = await evaluarReglasPorCategoria(registro, 'ortografia', texto)
    expect(Array.isArray(diagnosticos)).toBe(true)
    for (const d of diagnosticos) {
      expect(d.categoria).toBe('ortografia')
    }
  })

  it('debe ignorar reglas deshabilitadas', async () => {
    const texto = 'Test'
    const diagnosticos = await evaluarReglas(registro, texto)
    for (const d of diagnosticos) {
      const regla = registro.reglas.get(d.reglaId)
      expect(regla?.habilitada).toBe(true)
    }
  })

  it('debe retornar array vacío para texto vacío', async () => {
    const diagnosticos = await evaluarReglas(registro, '')
    expect(diagnosticos).toEqual([])
  })
})
