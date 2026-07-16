'use client'

/**
 * Tarjeta individual de sugerencia.
 *
 * Muestra los detalles de una sugerencia específica:
 * - Badge con tipo e icono (ortografía → SpellCheck, sintaxis → Brain, estilo → Languages)
 * - Texto original tachado
 * - Texto corregido en recuadro verde
 * - Justificación pedagógica
 * - Botones "Integrar" y "Preservar" (ambos con min-h-[44px] para touch targets)
 *
 * Se renderiza dentro de PanelSugerencias cuando el usuario hace clic
 * en una palabra resaltada en el panel de escritura.
 */

import { motion } from 'framer-motion'
import { CheckCircle2, XCircle, Brain, Languages, SpellCheck } from 'lucide-react'
import { cn } from '@/app/lib/utilidades'
import type { Sugerencia as TipoSugerencia } from '@/app/tipos'

/** Configuración visual por tipo de sugerencia. */
const configuracionTipo: Record<
  TipoSugerencia['tipo'],
  {
    etiqueta: string
    icono: React.ComponentType<{ className?: string }>
    badge: string
  }
> = {
  sintaxis: {
    etiqueta: 'Sintaxis',
    icono: Brain,
    badge: 'bg-amber-200 dark:bg-amber-800/60 text-amber-800 dark:text-amber-200',
  },
  estilo: {
    etiqueta: 'Identidad Regional',
    icono: Languages,
    badge: 'bg-emerald-200 dark:bg-emerald-800/60 text-emerald-800 dark:text-emerald-200',
  },
  ortografia: {
    etiqueta: 'Ortografía',
    icono: SpellCheck,
    badge: 'bg-sky-200 dark:bg-sky-800/60 text-sky-800 dark:text-sky-200',
  },
}

interface PropiedadesSugerencia {
  sugerencia: TipoSugerencia
  /** Índice actual (1-based) para mostrar "Sugerencia X de Y". */
  indice: number
  /** Total de sugerencias activas. */
  total: number
  alIntegrar: () => void
  alPreservar: () => void
}

export function Sugerencia({
  sugerencia,
  indice,
  total,
  alIntegrar,
  alPreservar,
}: PropiedadesSugerencia) {
  const config = configuracionTipo[sugerencia.tipo]
  const Icono = config.icono

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-4"
    >
      {total > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-600">
            Sugerencia {indice} de {total}
          </span>
        </div>
      )}

      <div>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
            config.badge,
          )}
        >
          <Icono className="h-3 w-3" />
          {config.etiqueta}
        </span>
      </div>

      <div>
        <span className="text-xs text-zinc-600">Texto original:</span>
        <p className="mt-0.5 rounded-lg bg-zinc-800/50 px-3 py-2 text-sm text-zinc-400 line-through">
          {sugerencia.textoOriginal}
        </p>
      </div>

      <div>
        <span className="text-xs text-zinc-600">Sugerencia:</span>
        <p className="mt-0.5 rounded-lg bg-emerald-950/30 px-3 py-2 text-sm text-emerald-300 ring-1 ring-emerald-800/50">
          {sugerencia.textoCorregido}
        </p>
      </div>

      <div className="flex-1">
        <span className="text-xs text-zinc-600">Justificación Soberana:</span>
        <p className="mt-0.5 text-sm leading-relaxed text-zinc-400">
          {sugerencia.justificacion}
        </p>
      </div>

      <div className="border-t border-zinc-800" />

      <div className="flex gap-2">
        <button
          onClick={alIntegrar}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-500 active:bg-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4" />
          Integrar
        </button>
        <button
          onClick={alPreservar}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2 text-sm font-medium text-zinc-300 shadow-sm transition-all hover:bg-zinc-700 hover:text-zinc-100 active:bg-zinc-600"
        >
          <XCircle className="h-4 w-4" />
          Preservar
        </button>
      </div>
    </motion.div>
  )
}
