/**
 * Endpoint POST `/api/v2/analizar`.
 *
 * Motor de análisis v2 — 100% local, sin servicios externos.
 * Flujo: cargarRecursos → evaluarReglas → priorizar → vincularExplicaciones → formatear
 */

import { NextResponse } from 'next/server'
import type { PeticionAnalisis } from '@/app/tipos'
import { cargarRecursos } from '@/app/motor/cargador'
import { evaluarReglas } from '@/app/motor/evaluador'
import { priorizarDiagnosticos, formatearComoSugerencia, construirTextoCorregido } from '@/app/motor/priorizador'
import { vincularExplicaciones } from '@/app/motor/explicaciones'

export async function POST(request: Request): Promise<NextResponse> {
  const inicio = performance.now()

  try {
    const cuerpo: PeticionAnalisis = await request.json()

    if (!cuerpo.texto || typeof cuerpo.texto !== 'string') {
      return NextResponse.json(
        { error: 'Se requiere un campo "texto" de tipo string' },
        { status: 400 }
      )
    }

    if (cuerpo.texto.trim().length === 0) {
      return NextResponse.json(
        { sugerencias: [], textoAnalizado: cuerpo.texto, textoCorregido: '' },
        { status: 200 }
      )
    }

    const textoOriginal = cuerpo.texto

    const registro = cargarRecursos()
    const diagnosticosCrudos = await evaluarReglas(registro, textoOriginal)
    const diagnosticosFinales = priorizarDiagnosticos(diagnosticosCrudos)
    const resultadoExplicaciones = vincularExplicaciones(diagnosticosFinales, registro)

    const sugerencias = resultadoExplicaciones.diagnosticosEnriquecidos.map((entry) => {
      const sugerencia = formatearComoSugerencia(entry.diagnostico)
      if (entry.explicacion) {
        sugerencia.justificacion = `${entry.explicacion.titulo}: ${entry.explicacion.descripcion}`
      }
      return sugerencia
    })

    const textoCorregido = construirTextoCorregido(textoOriginal, diagnosticosFinales)
    const tiempoProcesamiento = performance.now() - inicio

    return NextResponse.json({
      sugerencias,
      textoAnalizado: textoOriginal,
      textoCorregido,
      meta: {
        version: '2.0',
        tiempoProcesamiento,
        reglasCargadas: registro.totalReglas,
        explicacionesCargadas: registro.totalExplicaciones,
        diagnosticosGenerados: diagnosticosFinales.length,
        explicacionesVinculadas: resultadoExplicaciones.totalConExplicacion,
        explicacionesFaltantes: resultadoExplicaciones.explicacionesFaltantes,
      },
    })
  } catch (error) {
    console.error('Error en análisis v2:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor durante el análisis' },
      { status: 500 }
    )
  }
}
