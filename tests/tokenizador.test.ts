import { describe, it, expect } from 'vitest'
import { segmentarEnOraciones, tokenizarTexto } from '@/app/motor/tokenizador'

describe('Tokenizador', () => {
  describe('segmentarEnOraciones', () => {
    it('debe segmentar texto en oraciones', () => {
      const texto = 'Hola mundo. ¿Cómo estás? Bien.'
      const oraciones = segmentarEnOraciones(texto)
      expect(oraciones.length).toBeGreaterThanOrEqual(2)
    })

    it('debe retornar array vacío para texto vacío', () => {
      const oraciones = segmentarEnOraciones('')
      expect(oraciones).toEqual([])
    })

    it('debe retornar array vacío para solo espacios', () => {
      const oraciones = segmentarEnOraciones('   ')
      expect(oraciones).toEqual([])
    })

    it('debe mantener posiciones absolutas', () => {
      const texto = 'Primera oración. Segunda oración.'
      const oraciones = segmentarEnOraciones(texto)
      expect(oraciones[0].posicion.inicio).toBe(0)
      expect(oraciones[oraciones.length - 1].texto.length).toBeGreaterThan(0)
    })

    it('debe asignar índices secuenciales', () => {
      const texto = 'Primera. Segunda. Tercera.'
      const oraciones = segmentarEnOraciones(texto)
      oraciones.forEach((o, i) => {
        expect(o.indice).toBe(i)
      })
    })
  })

  describe('tokenizarTexto', () => {
    it('debe tokenizar palabras', () => {
      const tokens = tokenizarTexto('Hola mundo')
      expect(tokens.length).toBe(2)
      expect(tokens[0].texto).toBe('Hola')
      expect(tokens[1].texto).toBe('mundo')
    })

    it('debe identificar puntuación', () => {
      const tokens = tokenizarTexto('Hola, mundo!')
      const puntuacion = tokens.filter(t => t.esPuntuacion)
      expect(puntuacion.length).toBe(2)
    })

    it('debe mantener posiciones', () => {
      const texto = 'Hola mundo'
      const tokens = tokenizarTexto(texto)
      expect(tokens[0].posicion.inicio).toBe(0)
      expect(tokens[1].posicion.fin).toBe(texto.length)
    })

    it('debe manejar texto vacío', () => {
      const tokens = tokenizarTexto('')
      expect(tokens).toEqual([])
    })

    it('debe manejar solo puntuación', () => {
      const tokens = tokenizarTexto('...!!!')
      expect(tokens.length).toBeGreaterThan(0)
      tokens.forEach(t => {
        expect(t.esPuntuacion).toBe(true)
      })
    })
  })
})
