'use client'

/**
 * Panel de sugerencias (Panel de Autonomía Cognitiva).
 *
 * Muestra el estado del análisis y las sugerencias disponibles.
 * Maneja 5 estados visuales:
 * 1. Análisis no iniciado → bienvenida discreta
 * 2. Análisis completado, sin sugerencias → "Tu texto no tiene errores"
 * 3. Análisis completado, con sugerencias sin seleccionar → "Haga clic en una"
 * 4. Análisis completado, todas revisadas → "¡Revisión completada!"
 * 5. Sugerencia seleccionada → detalle con Integrar/Preservar
 *
 * En mobile se muestra como tab (alternando con Editor).
 * En desktop (lg+) se muestra como panel derecho fijo.
 */

import { motion } from 'framer-motion'
import { CheckCircle2, BookOpen, Search } from 'lucide-react'
import { Sugerencia } from './Sugerencia'
import type { Sugerencia as TipoSugerencia } from '@/app/tipos'

interface PropiedadesPanelSugerencias {
  /** Si el análisis ya finalizó. */
  analisisCompletado: boolean
  /** Sugerencias que aún no han sido resueltas ni preservadas. */
  sugerenciasActivas: TipoSugerencia[]
  /** ID de la sugerencia actualmente seleccionada (null si ninguna). */
  idSeleccionado: string | null
  /** Total de sugerencias generadas (incluyendo resueltas/preservadas). */
  totalSugerencias: number
  /** Índice 1-based de la sugerencia seleccionada dentro de las activas. */
  indiceActual: number
  alIntegrar: () => void
  alPreservar: () => void
}

export function PanelSugerencias({
  analisisCompletado,
  sugerenciasActivas,
  idSeleccionado,
  totalSugerencias,
  indiceActual,
  alIntegrar,
  alPreservar,
}: PropiedadesPanelSugerencias) {
  const sugerenciaSeleccionada =
    sugerenciasActivas.find((s) => s.id === idSeleccionado) ?? null

  return (
    <div className="flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm lg:h-auto">
      <div className="border-b border-zinc-800 px-4 py-2.5">
        <span className="text-xs font-medium tracking-wider text-zinc-500 uppercase">
          Panel de Autonomía Cognitiva
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Estado completado — todas revisadas */}
        {!sugerenciaSeleccionada &&
            analisisCompletado &&
            sugerenciasActivas.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex h-full flex-col items-center justify-center gap-3 text-center"
                >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-950/30 ring-1 ring-emerald-800/40">
                        <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-emerald-300">
                            ¡Revisión completada!
                        </p>
                        <p className="text-xs text-zinc-500">
                            Todas las sugerencias han sido revisadas.
                        </p>
                    </div>
                </motion.div>
            )}

        {/* Sin sugerencias encontradas */}
        {!sugerenciaSeleccionada &&
            analisisCompletado &&
            totalSugerencias > 0 &&
            sugerenciasActivas.length === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex h-full flex-col items-center justify-center gap-3 text-center"
                >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/50 ring-1 ring-zinc-700/50">
                        <Search className="h-7 w-7 text-zinc-500" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-zinc-400">
                            Sin sugerencias disponibles
                        </p>
                        <p className="mt-1 text-xs text-zinc-600 max-w-xs">
                            Tu texto no tiene errores detectados.
                            Escribe con confianza.
                        </p>
                    </div>
                </motion.div>
            )}

        {/* Hay sugerencias, esperando clic */}
        {!sugerenciaSeleccionada &&
            analisisCompletado &&
            sugerenciasActivas.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex h-full flex-col items-center justify-center gap-3 text-center"
                >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/50 ring-1 ring-zinc-700/50">
                        <BookOpen className="h-7 w-7 text-zinc-500" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-zinc-400">
                            {sugerenciasActivas.length} sugerencia
                            {sugerenciasActivas.length !== 1 ? "s" : ""}{" "}
                            encontrada
                            {sugerenciasActivas.length !== 1 ? "s" : ""}
                        </p>
                        <p className="text-xs text-zinc-600">
                            Haga clic en una palabra resaltada para ver
                            los detalles.
                        </p>
                    </div>
                </motion.div>
            )}

        {/* Estado vacío — bienvenida */}
        {!sugerenciaSeleccionada && !analisisCompletado && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-full flex-col items-center justify-center gap-3 text-center"
            >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/50 ring-1 ring-zinc-700/50">
                    <BookOpen className="h-7 w-7 text-zinc-500" />
                </div>
                <div>
                    <p className="text-sm font-medium text-zinc-400">
                        Tu espacio es soberano.
                    </p>
                    <p className="text-xs text-zinc-600">
                        Escribe con confianza.
                    </p>
                </div>
            </motion.div>
        )}

        {/* Detalle de sugerencia */}
        {sugerenciaSeleccionada && (
            <Sugerencia
                sugerencia={sugerenciaSeleccionada}
                indice={indiceActual}
                total={totalSugerencias}
                alIntegrar={alIntegrar}
                alPreservar={alPreservar}
            />
        )}
      </div>
    </div>
  )
}
