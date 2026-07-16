import { ZodRegla, ZodExplicacion, type ReglaValidada, type ExplicacionValidada } from '../core/validacion'
import { REGLAS_CRUDAS, EXPLICACIONES_CRUDAS } from '../recursos/manifest'
import type { CategoriaRegla } from '../tipos/regla'

export interface ErrorCarga {
  id: string
  tipo: 'regla' | 'explicacion'
  errores: string[]
}

export interface RegistroReglas {
  reglas: Map<string, ReglaValidada>
  explicaciones: Map<string, ExplicacionValidada>
  porCategoria: Map<CategoriaRegla, ReglaValidada[]>
  porPrioridad: ReglaValidada[]
  errores: ErrorCarga[]
  totalReglas: number
  totalExplicaciones: number
  totalErrores: number
}

let registroCache: RegistroReglas | null = null

function validarReglaCruda(raw: unknown): { ok: true; regla: ReglaValidada } | { ok: false; error: ErrorCarga } {
  const result = ZodRegla.safeParse(raw)
  if (result.success) {
    return { ok: true, regla: result.data }
  }
  return {
    ok: false,
    error: {
      id: (raw as Record<string, unknown>)?.id as string ?? 'desconocido',
      tipo: 'regla',
      errores: result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
    },
  }
}

function validarExplicacionCruda(raw: unknown): { ok: true; explicacion: ExplicacionValidada } | { ok: false; error: ErrorCarga } {
  const result = ZodExplicacion.safeParse(raw)
  if (result.success) {
    return { ok: true, explicacion: result.data }
  }
  return {
    ok: false,
    error: {
      id: (raw as Record<string, unknown>)?.id as string ?? 'desconocido',
      tipo: 'explicacion',
      errores: result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
    },
  }
}

export function cargarRecursos(): RegistroReglas {
  if (registroCache) return registroCache

  const reglas = new Map<string, ReglaValidada>()
  const explicaciones = new Map<string, ExplicacionValidada>()
  const porCategoria = new Map<CategoriaRegla, ReglaValidada[]>()
  const errores: ErrorCarga[] = []

  for (const raw of REGLAS_CRUDAS) {
    const result = validarReglaCruda(raw)
    if (result.ok) {
      reglas.set(result.regla.id, result.regla)
      const lista = porCategoria.get(result.regla.categoria) ?? []
      lista.push(result.regla)
      porCategoria.set(result.regla.categoria, lista)
    } else {
      errores.push(result.error)
    }
  }

  for (const raw of EXPLICACIONES_CRUDAS) {
    const result = validarExplicacionCruda(raw)
    if (result.ok) {
      explicaciones.set(result.explicacion.id, result.explicacion)
    } else {
      errores.push(result.error)
    }
  }

  const porPrioridad = Array.from(reglas.values()).sort((a, b) => b.prioridad - a.prioridad)

  registroCache = {
    reglas,
    explicaciones,
    porCategoria,
    porPrioridad,
    errores,
    totalReglas: reglas.size,
    totalExplicaciones: explicaciones.size,
    totalErrores: errores.length,
  }

  return registroCache
}

export function obtenerReglasPorCategoria(categoria: CategoriaRegla): ReglaValidada[] {
  const registro = cargarRecursos()
  return registro.porCategoria.get(categoria) ?? []
}

export function obtenerExplicacion(id: string): ExplicacionValidada | undefined {
  const registro = cargarRecursos()
  return registro.explicaciones.get(id)
}

export function reiniciarCache(): void {
  registroCache = null
}
