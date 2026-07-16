'use client'

/**
 * Selector de modo de revisión: Consciente o Fluido.
 *
 * - Consciente: el usuario revisa cada sugerencia individualmente
 *   antes de decidir si la integra o la preserva.
 * - Fluido: las correcciones ortográficas se aplican automáticamente
 *   al analizar el texto.
 *
 * Diseño compacto: en mobile muestra "Consc." en vez de "Consciente"
 * para ahorrar espacio. La descripción del modo solo se ve en sm+.
 */

import { Brain, Zap } from 'lucide-react'
import { cn } from '@/app/lib/utilidades'
import type { ModoRevision } from '@/app/tipos'

interface PropiedadesSelectorModo {
  modo: ModoRevision
  alCambiarModo: (modo: ModoRevision) => void
}

export function SelectorModo({ modo, alCambiarModo }: PropiedadesSelectorModo) {
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex rounded-lg border border-zinc-700 bg-zinc-800 p-0.5">
        <button
          onClick={() => alCambiarModo('consciente')}
          className={cn(
            'flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-all sm:px-3',
            modo === 'consciente'
              ? 'bg-zinc-900 text-zinc-100 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-300',
          )}
        >
          <Brain className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Consciente</span>
          <span className="sm:hidden">Consc.</span>
        </button>
        <button
          onClick={() => alCambiarModo('fluido')}
          className={cn(
            'flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-all sm:px-3',
            modo === 'fluido'
              ? 'bg-zinc-900 text-zinc-100 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-300',
          )}
        >
          <Zap className="h-3.5 w-3.5" />
          Fluido
        </button>
      </div>
      <p className="hidden text-[10px] text-zinc-600 leading-tight text-right max-w-48 sm:block">
        {modo === 'consciente'
          ? 'Revisión paso a paso: analice cada sugerencia antes de aplicarla.'
          : 'Automático: errores ortográficos se corrigen al instante.'}
      </p>
    </div>
  )
}
