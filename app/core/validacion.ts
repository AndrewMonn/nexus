import { z } from 'zod'

export const ZodCategoriaRegla = z.enum([
  'ortografia',
  'gramatica',
  'sintaxis',
  'puntuacion',
  'estilo',
  'regionalismos',
])

export const ZodSeveridadRegla = z.enum(['baja', 'media', 'alta'])

export const ZodTipoPatron = z.enum(['regex', 'lista', 'diccionario', 'contexto', 'procedural'])

export const ZodCondicionRegla = z.object({
  tipo: z.enum(['contexto', 'exclusion', 'obligatorio', 'opcional']),
  descripcion: z.string(),
  parametros: z.record(z.string(), z.unknown()).optional(),
})

export const ZodEjemploRegla = z.object({
  incorrecto: z.string(),
  correcto: z.string(),
  descripcion: z.string().optional(),
})

export const ZodCorreccionRegla = z.object({
  reemplazo: z.string(),
  descripcion: z.string().optional(),
})

export const ZodRegla = z.object({
  id: z.string().min(1),
  categoria: ZodCategoriaRegla,
  prioridad: z.number().int().min(0).max(100),
  tipo: ZodTipoPatron,
  patron: z.string(),
  banderasRegex: z.string().optional(),
  condiciones: z.array(ZodCondicionRegla).optional(),
  mensaje: z.string().min(1),
  explicacionId: z.string().min(1),
  ejemplos: z.array(ZodEjemploRegla).optional(),
  correcciones: z.array(ZodCorreccionRegla).optional(),
  gruposCorreccion: z.array(z.boolean()).optional(),
  habilitada: z.boolean(),
  descripcion: z.string().optional(),
})

export const ZodExplicacion = z.object({
  id: z.string().min(1),
  titulo: z.string().min(1),
  descripcion: z.string().min(1),
  fundamento: z.string().min(1),
  ejemploIncorrecto: z.string().min(1),
  ejemploCorrecto: z.string().min(1),
  referencia: z.string().optional(),
  categoria: z.string().optional(),
})

export type ReglaValidada = z.infer<typeof ZodRegla>
export type ExplicacionValidada = z.infer<typeof ZodExplicacion>
