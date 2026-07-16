'use client'

/**
 * Superposición animada que se muestra durante el análisis de texto.
 *
 * Presenta un spinner + lista de pasos de análisis con indicadores
 * de progreso. Cada paso se anima con framer-motion al completarse.
 *
 * Se posiciona como overlay absoluto sobre el panel de escritura,
 * cubriendo el textarea mientras el motor procesa.
 */

import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { cn } from '@/app/lib/utilidades'

/** Un paso del proceso de análisis visualizado en la superposición. */
interface PasoProcesamiento {
  /** Clave interna para React key. */
  clave: string
  /** Texto mostrado al usuario. */
  etiqueta: string
  /** Si el paso ya finalizó. */
  completado: boolean
}

interface PropiedadesSuperposicion {
  /** Si la superposición debe ser visible. */
  visible: boolean
  /** Lista de pasos de análisis a mostrar. */
  pasos: PasoProcesamiento[]
}

export function SuperposicionAnalisis({ visible, pasos }: PropiedadesSuperposicion) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-b-xl bg-zinc-900/90 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
            <span className="text-sm font-medium text-zinc-300">
              Analizando texto...
            </span>
          </div>
          <div className="flex flex-col gap-1 text-xs text-zinc-500">
            {pasos.map((paso) => (
              <motion.div
                key={paso.clave}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: paso.completado ? 1 : 0.4, x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-1.5"
              >
                <CheckCircle2
                  className={cn(
                    'h-3.5 w-3.5 transition-colors duration-300',
                    paso.completado ? 'text-emerald-500' : 'text-zinc-600',
                  )}
                />
                {paso.etiqueta}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
