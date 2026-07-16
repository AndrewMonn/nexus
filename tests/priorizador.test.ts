import { describe, it, expect } from 'vitest'
import {
  eliminarDuplicados,
  resolverConflictos,
  ordenarPorPrioridad,
  priorizarDiagnosticos,
  formatearComoSugerencia,
  construirTextoCorregido,
} from '@/app/motor/priorizador'
import type { Diagnostico } from '@/app/tipos'

function crearDiagnosticoParcial(overrides: Partial<Diagnostico> = {}): Diagnostico {
  return {
    id: `diag-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
    reglaId: 'test-regla',
    categoria: 'ortografia',
    severidad: 'media',
    textoOriginal: 'testo',
    textoCorregido: 'texto',
    posicion: { inicio: 0, fin: 5 },
    explicacionId: 'test-explicacion',
    mensaje: 'Error de ortografía',
    prioridadRegla: 70,
    ...overrides,
  }
}

describe('Priorizador de diagnósticos', () => {
  describe('eliminarDuplicados', () => {
    it('debe eliminar duplicados por posición y texto', () => {
      const d1 = crearDiagnosticoParcial({ posicion: { inicio: 0, fin: 5 }, textoOriginal: 'testo' })
      const d2 = crearDiagnosticoParcial({ posicion: { inicio: 0, fin: 5 }, textoOriginal: 'testo' })
      const resultado = eliminarDuplicados([d1, d2])
      expect(resultado.length).toBe(1)
    })

    it('debe mantener diagnósticos diferentes', () => {
      const d1 = crearDiagnosticoParcial({ posicion: { inicio: 0, fin: 5 }, textoOriginal: 'testo' })
      const d2 = crearDiagnosticoParcial({ posicion: { inicio: 10, fin: 15 }, textoOriginal: 'otro' })
      const resultado = eliminarDuplicados([d1, d2])
      expect(resultado.length).toBe(2)
    })
  })

  describe('resolverConflictos', () => {
    it('debe resolver conflictos por posición', () => {
      const d1 = crearDiagnosticoParcial({ posicion: { inicio: 0, fin: 10 }, severidad: 'baja' })
      const d2 = crearDiagnosticoParcial({ posicion: { inicio: 5, fin: 15 }, severidad: 'alta' })
      const resultado = resolverConflictos([d1, d2])
      expect(resultado.length).toBe(1)
      expect(resultado[0].severidad).toBe('baja')
    })

    it('debe mantener diagnósticos sin conflicto', () => {
      const d1 = crearDiagnosticoParcial({ posicion: { inicio: 0, fin: 5 } })
      const d2 = crearDiagnosticoParcial({ posicion: { inicio: 10, fin: 15 } })
      const resultado = resolverConflictos([d1, d2])
      expect(resultado.length).toBe(2)
    })
  })

  describe('ordenarPorPrioridad', () => {
    it('debe ordenar por severidad', () => {
      const d1 = crearDiagnosticoParcial({ severidad: 'baja' })
      const d2 = crearDiagnosticoParcial({ severidad: 'alta' })
      const d3 = crearDiagnosticoParcial({ severidad: 'media' })
      const resultado = ordenarPorPrioridad([d1, d2, d3])
      expect(resultado[0].severidad).toBe('alta')
      expect(resultado[1].severidad).toBe('media')
      expect(resultado[2].severidad).toBe('baja')
    })

    it('debe ordenar por posición en empate', () => {
      const d1 = crearDiagnosticoParcial({ severidad: 'media', posicion: { inicio: 10, fin: 15 } })
      const d2 = crearDiagnosticoParcial({ severidad: 'media', posicion: { inicio: 0, fin: 5 } })
      const resultado = ordenarPorPrioridad([d1, d2])
      expect(resultado[0].posicion.inicio).toBe(0)
      expect(resultado[1].posicion.inicio).toBe(10)
    })
  })

  describe('priorizarDiagnosticos', () => {
    it('debe ejecutar pipeline completo', () => {
      const d1 = crearDiagnosticoParcial({ posicion: { inicio: 0, fin: 5 }, textoOriginal: 'testo' })
      const d2 = crearDiagnosticoParcial({ posicion: { inicio: 0, fin: 5 }, textoOriginal: 'testo' })
      const d3 = crearDiagnosticoParcial({ posicion: { inicio: 10, fin: 15 }, textoOriginal: 'otro' })
      const resultado = priorizarDiagnosticos([d1, d2, d3])
      expect(resultado.length).toBe(2)
    })
  })

  describe('formatearComoSugerencia', () => {
    it('debe formatear correctamente', () => {
      const d = crearDiagnosticoParcial({ severidad: 'alta', mensaje: 'Error de test' })
      const sugerencia = formatearComoSugerencia(d)
      expect(sugerencia).toHaveProperty('id')
      expect(sugerencia).toHaveProperty('tipo')
      expect(sugerencia).toHaveProperty('severidad')
      expect(sugerencia).toHaveProperty('textoOriginal')
      expect(sugerencia).toHaveProperty('textoCorregido')
      expect(sugerencia).toHaveProperty('justificacion')
      expect(sugerencia).toHaveProperty('posicion')
      expect(sugerencia.justificacion).toContain('Error de test')
    })

    it('debe mapear categorías correctamente', () => {
      const d1 = crearDiagnosticoParcial({ categoria: 'estilo' })
      const d2 = crearDiagnosticoParcial({ categoria: 'gramatica' })
      const d3 = crearDiagnosticoParcial({ categoria: 'ortografia' })
      expect(formatearComoSugerencia(d1).tipo).toBe('estilo')
      expect(formatearComoSugerencia(d2).tipo).toBe('sintaxis')
      expect(formatearComoSugerencia(d3).tipo).toBe('ortografia')
    })
  })

  describe('construirTextoCorregido', () => {
    it('debe aplicar correcciones', () => {
      const texto = 'Hola testo mundo'
      const d = crearDiagnosticoParcial({
        textoOriginal: 'testo',
        textoCorregido: 'texto',
        posicion: { inicio: 5, fin: 10 },
      })
      const resultado = construirTextoCorregido(texto, [d])
      expect(resultado).toBe('Hola texto mundo')
    })

    it('debe aplicar de atrás hacia adelante', () => {
      const texto = 'testo testo'
      const d1 = crearDiagnosticoParcial({
        textoOriginal: 'testo',
        textoCorregido: 'texto',
        posicion: { inicio: 6, fin: 11 },
      })
      const d2 = crearDiagnosticoParcial({
        textoOriginal: 'testo',
        textoCorregido: 'texto',
        posicion: { inicio: 0, fin: 5 },
      })
      const resultado = construirTextoCorregido(texto, [d1, d2])
      expect(resultado).toBe('texto texto')
    })

    it('debe ignorar correcciones inválidas', () => {
      const texto = 'Hola mundo'
      const d = crearDiagnosticoParcial({
        textoOriginal: 'testo',
        textoCorregido: 'texto',
        posicion: { inicio: 100, fin: 105 },
      })
      const resultado = construirTextoCorregido(texto, [d])
      expect(resultado).toBe('Hola mundo')
    })
  })
})
