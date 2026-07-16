import type { Regla, Diagnostico, CategoriaRegla } from '@/app/tipos'
import type { RegistroReglas } from './cargador'
import { calcularPosicionEnTexto } from '@/app/lib/utilidades'
import { obtenerRegexCacheada } from './cache'
import { inicializarDiccionario, esPalabraCorrecta, obtenerSugerencias } from '@/app/lib/analisis/diccionario'

function generarIdDiagnostico(): string {
  const timestamp = Date.now().toString(36)
  const aleatorio = Math.random().toString(36).substring(2, 8)
  return `diag-${timestamp}-${aleatorio}`
}

function resolverBackreferences(reemplazo: string, coincidencia: RegExpExecArray): string {
  let resultado = reemplazo
  for (let i = 1; i < coincidencia.length; i++) {
    const grupo = coincidencia[i] ?? ''
    resultado = resultado.replace(`$${i}`, grupo)
  }
  return resultado
}

function evaluarRegex(regla: Regla, texto: string): Diagnostico[] {
  if (!regla.patron) return []

  const banderas = regla.banderasRegex || 'gi'
  const regex = obtenerRegexCacheada(regla.patron, banderas)
  const diagnosticos: Diagnostico[] = []
  let coincidencia: RegExpExecArray | null

  regex.lastIndex = 0
  while ((coincidencia = regex.exec(texto)) !== null) {
    const textoOriginal = coincidencia[0]
    if (!textoOriginal.trim()) continue

    let textoCorregido = textoOriginal
    if (regla.correcciones && regla.gruposCorreccion) {
      for (let i = 0; i < regla.gruposCorreccion.length; i++) {
        if (regla.gruposCorreccion[i] && coincidencia[i + 1]) {
          const correccion = regla.correcciones[i]
          if (correccion) {
            textoCorregido = resolverBackreferences(correccion.reemplazo, coincidencia)
          }
          break
        }
      }
    } else if (regla.correcciones && regla.correcciones.length > 0) {
      textoCorregido = resolverBackreferences(regla.correcciones[0].reemplazo, coincidencia)
    }

    diagnosticos.push({
      id: generarIdDiagnostico(),
      reglaId: regla.id,
      categoria: regla.categoria,
      severidad: regla.prioridad >= 80 ? 'alta' : regla.prioridad >= 60 ? 'media' : 'baja',
      textoOriginal,
      textoCorregido,
      posicion: {
        inicio: coincidencia.index,
        fin: coincidencia.index + textoOriginal.length,
      },
      explicacionId: regla.explicacionId,
      mensaje: regla.mensaje,
      prioridadRegla: regla.prioridad,
    })
  }

  return diagnosticos
}

function evaluarLista(regla: Regla, texto: string): Diagnostico[] {
  if (!regla.patron) return []

  const palabras = regla.patron.split(',').map(p => p.trim()).filter(Boolean)
  const diagnosticos: Diagnostico[] = []

  const exclusiones = new Set<string>()
  for (const cond of regla.condiciones ?? []) {
    if (cond.tipo === 'exclusion' && Array.isArray(cond.parametros?.lista)) {
      for (const w of cond.parametros.lista) exclusiones.add(String(w).toLowerCase())
    }
  }

  for (const palabra of palabras) {
    if (!palabra) continue
    if (exclusiones.has(palabra.toLowerCase())) continue

    const patronPalabra = new RegExp(`\\b${palabra}\\b`, 'gi')
    let coincidencia: RegExpExecArray | null

    patronPalabra.lastIndex = 0
    while ((coincidencia = patronPalabra.exec(texto)) !== null) {
      const textoOriginal = coincidencia[0]
      const posicion = calcularPosicionEnTexto(texto, textoOriginal, coincidencia.index)

      diagnosticos.push({
        id: generarIdDiagnostico(),
        reglaId: regla.id,
        categoria: regla.categoria,
        severidad: regla.prioridad >= 80 ? 'alta' : regla.prioridad >= 60 ? 'media' : 'baja',
        textoOriginal,
        textoCorregido: textoOriginal,
        posicion,
        explicacionId: regla.explicacionId,
        mensaje: regla.mensaje,
        prioridadRegla: regla.prioridad,
      })
    }
  }

  return diagnosticos
}

function evaluarDiccionario(regla: Regla, texto: string): Diagnostico[] {
  const palabras = texto.split(/\s+/).filter(Boolean)
  const diagnosticos: Diagnostico[] = []

  for (const palabra of palabras) {
    const limpia = palabra.replace(/[.,;:!?¡¿""''()[\]{}]/g, '')
    if (limpia.length < 2) continue

    const correcta = esPalabraCorrecta(limpia.toLowerCase())
    if (correcta) continue

    const sugerencias = obtenerSugerencias(limpia.toLowerCase())
    if (sugerencias.length === 0) continue

    const mejorSugerencia = sugerencias[0]
    const posicion = calcularPosicionEnTexto(texto, palabra)

    diagnosticos.push({
      id: generarIdDiagnostico(),
      reglaId: regla.id,
      categoria: regla.categoria,
      severidad: regla.prioridad >= 80 ? 'alta' : regla.prioridad >= 60 ? 'media' : 'baja',
      textoOriginal: limpia,
      textoCorregido: mejorSugerencia,
      posicion,
      explicacionId: regla.explicacionId,
      mensaje: regla.mensaje,
      prioridadRegla: regla.prioridad,
    })
  }

  return diagnosticos
}

function evaluarContexto(_regla: Regla, _texto: string): Diagnostico[] {
  return []
}

interface ParDeSignos {
  abridor: string
  cerrador: string
  nombre: string
  accionCierreHuerfano: 'agregar_oponer' | 'eliminar'
}

const PARES_DE_SIGNOS: ParDeSignos[] = [
  { abridor: '(', cerrador: ')', nombre: 'paréntesis', accionCierreHuerfano: 'eliminar' },
  { abridor: '[', cerrador: ']', nombre: 'corchetes', accionCierreHuerfano: 'eliminar' },
  { abridor: '{', cerrador: '}', nombre: 'llaves', accionCierreHuerfano: 'eliminar' },
  { abridor: '¿', cerrador: '?', nombre: 'interrogación', accionCierreHuerfano: 'agregar_oponer' },
  { abridor: '¡', cerrador: '!', nombre: 'exclamación', accionCierreHuerfano: 'agregar_oponer' },
  { abridor: '«', cerrador: '»', nombre: 'comillas angulares', accionCierreHuerfano: 'eliminar' },
  { abridor: '\u201C', cerrador: '\u201D', nombre: 'comillas latinas', accionCierreHuerfano: 'eliminar' },
  { abridor: '"', cerrador: '"', nombre: 'comillas rectas', accionCierreHuerfano: 'eliminar' },
  { abridor: '\u2018', cerrador: '\u2019', nombre: 'comillas simples', accionCierreHuerfano: 'eliminar' },
]

function evaluarParidadSignos(_regla: Regla, texto: string): Diagnostico[] {
  const diagnosticos: Diagnostico[] = []

  for (const par of PARES_DE_SIGNOS) {
    const posicionesAbriredores: number[] = []
    const posicionesCerradores: number[] = []

    for (let i = 0; i < texto.length; i++) {
      if (texto[i] === par.abridor) posicionesAbriredores.push(i)
      if (texto[i] === par.cerrador) posicionesCerradores.push(i)
    }

    const parejasFormadas: Set<number> = new Set()
    for (const posAb of posicionesAbriredores) {
      for (const posCe of posicionesCerradores) {
        if (posCe > posAb && !parejasFormadas.has(posCe)) {
          parejasFormadas.add(posCe)
          parejasFormadas.add(posAb)
          break
        }
      }
    }

    for (const posAb of posicionesAbriredores) {
      if (!parejasFormadas.has(posAb)) {
        let finBusqueda = texto.length
        for (let i = posAb + 1; i < texto.length; i++) {
          if (texto[i] === '.' || texto[i] === ',' || texto[i] === ';' || texto[i] === ':') {
            finBusqueda = i + 1
            break
          }
        }

        const fragmento = texto.substring(posAb, finBusqueda)
        diagnosticos.push({
          id: generarIdDiagnostico(),
          reglaId: 'paridad-signos',
          categoria: 'puntuacion',
          severidad: 'alta',
          textoOriginal: fragmento,
          textoCorregido: fragmento + par.cerrador,
          posicion: { inicio: posAb, fin: finBusqueda },
          explicacionId: 'paridad-signos',
          mensaje: `Falta el cierre del ${par.nombre}. El signo "${par.abridor}" debe tener su correspondiente "${par.cerrador}".`,
          prioridadRegla: 90,
        })
      }
    }

    for (const posCe of posicionesCerradores) {
      if (!parejasFormadas.has(posCe)) {
        let inicioBusqueda = 0
        for (let i = posCe - 1; i >= 0; i--) {
          if (texto[i] === '.' || texto[i] === ',' || texto[i] === ';' || texto[i] === ':') {
            inicioBusqueda = i + 1
            break
          }
        }

        const fragmento = texto.substring(inicioBusqueda, posCe + 1)

        if (par.accionCierreHuerfano === 'agregar_oponer') {
          diagnosticos.push({
            id: generarIdDiagnostico(),
            reglaId: 'paridad-signos',
            categoria: 'puntuacion',
            severidad: 'alta',
            textoOriginal: fragmento,
            textoCorregido: par.abridor + fragmento,
            posicion: { inicio: inicioBusqueda, fin: posCe + 1 },
            explicacionId: 'paridad-signos',
            mensaje: `Falta el signo de apertura "${par.abridor}". En español, las preguntas y exclamaciones deben comenzar con su signo de apertura.`,
            prioridadRegla: 90,
          })
        } else {
          diagnosticos.push({
            id: generarIdDiagnostico(),
            reglaId: 'paridad-signos',
            categoria: 'puntuacion',
            severidad: 'media',
            textoOriginal: fragmento,
            textoCorregido: fragmento.replace(par.cerrador, ''),
            posicion: { inicio: inicioBusqueda, fin: posCe + 1 },
            explicacionId: 'paridad-signos',
            mensaje: `El cierre "${par.cerrador}" no tiene su apertura correspondiente. Puede ser un error de tipeo.`,
            prioridadRegla: 90,
          })
        }
      }
    }
  }

  return diagnosticos
}

const LIMITE_ORACION_LARGA = 30

function evaluarOracionesLargas(_regla: Regla, texto: string): Diagnostico[] {
  const diagnosticos: Diagnostico[] = []
  const PLACEHOLDER = '\x00ELLIPSIS\x00'

  const textoNormalizado = texto.replace(/\.{3,}/g, PLACEHOLDER)
  const partes = textoNormalizado.split(/(?<=[.!?¡¿])\s+/)
  const oraciones: string[] = []

  for (const parte of partes) {
    const restaurada = parte.replace(new RegExp(PLACEHOLDER, 'g'), '...')
    const trimmeada = restaurada.trim()
    if (trimmeada.length > 0) oraciones.push(trimmeada)
  }

  for (const oracion of oraciones) {
    const numPalabras = oracion.split(/\s+/).filter(p => p.length > 0).length

    if (numPalabras > LIMITE_ORACION_LARGA) {
      const posicion = calcularPosicionEnTexto(texto, oracion)
      diagnosticos.push({
        id: generarIdDiagnostico(),
        reglaId: 'oraciones-largas',
        categoria: 'sintaxis',
        severidad: 'media',
        textoOriginal: oracion.substring(0, 50) + '...',
        textoCorregido: oracion,
        posicion,
        explicacionId: 'oraciones-largas',
        mensaje: `Esta oración tiene ${numPalabras} palabras, lo cual dificulta la comprensión. Divídala en oraciones más cortas.`,
        prioridadRegla: 90,
      })
    }
  }

  return diagnosticos
}

function tieneCasingIncorrecto(palabra: string): boolean {
  if (palabra.length <= 1) return false
  const limpio = palabra.replace(/[.,;:!?¡¿""''()[\]{}]/g, '')
  if (limpio.length <= 1) return false

  const primera = limpio[0]
  const resto = limpio.slice(1)

  if (primera === primera.toUpperCase() && resto === resto.toLowerCase()) return false
  if (limpio === limpio.toUpperCase()) return false

  return /[A-ZÁÉÍÓÚÑ]/.test(resto) || (/^[a-záéíóúñ]/.test(primera) && /[A-ZÁÉÍÓÚÑ]/.test(resto))
}

function corregirCasing(palabra: string): string {
  const sinPuntuacion = palabra.replace(/[.,;:!?¡¿""''()[\]{}]/g, '')
  const normalizada = sinPuntuacion.toLowerCase()
  const primera = normalizada.charAt(0).toUpperCase() + normalizada.slice(1)
  const idx = palabra.indexOf(sinPuntuacion[0])
  const prefijo = palabra.slice(0, idx)
  const sufijo = palabra.slice(idx + sinPuntuacion.length)
  return prefijo + primera + sufijo
}

function evaluarCasing(_regla: Regla, texto: string): Diagnostico[] {
  const diagnosticos: Diagnostico[] = []
  const palabras = texto.split(/(\s+)/)
  let offset = 0

  for (const palabra of palabras) {
    if (/^\s+$/.test(palabra)) {
      offset += palabra.length
      continue
    }

    if (tieneCasingIncorrecto(palabra)) {
      const corregida = corregirCasing(palabra)
      diagnosticos.push({
        id: generarIdDiagnostico(),
        reglaId: 'casing',
        categoria: 'ortografia',
        severidad: 'media',
        textoOriginal: palabra,
        textoCorregido: corregida,
        posicion: { inicio: offset, fin: offset + palabra.length },
        explicacionId: 'casing',
        mensaje: `"${palabra}" tiene las mayúsculas mal colocadas. La forma correcta es "${corregida}".`,
        prioridadRegla: 90,
      })
    }

    offset += palabra.length
  }

  return diagnosticos
}

const EVALUADORES: Record<string, (regla: Regla, texto: string) => Diagnostico[]> = {
  regex: evaluarRegex,
  lista: evaluarLista,
  diccionario: evaluarDiccionario,
  contexto: evaluarContexto,
}

const EVALUADORES_PROCEDURALES: ((regla: Regla, texto: string) => Diagnostico[])[] = [
  evaluarParidadSignos,
  evaluarOracionesLargas,
  evaluarCasing,
]

export async function evaluarReglas(
  registro: RegistroReglas,
  texto: string
): Promise<Diagnostico[]> {
  await inicializarDiccionario()

  const diagnosticos: Diagnostico[] = []

  for (const regla of registro.reglas.values()) {
    if (!regla.habilitada) continue

    const evaluador = EVALUADORES[regla.tipo]
    if (!evaluador) continue

    const resultados = evaluador(regla, texto)
    diagnosticos.push(...resultados)
  }

  const reglaDummy: Regla = {
    id: '', categoria: 'sintaxis', prioridad: 0, tipo: 'regex',
    patron: '', mensaje: '', explicacionId: '', habilitada: true,
  }
  for (const evaluadorProcedural of EVALUADORES_PROCEDURALES) {
    diagnosticos.push(...evaluadorProcedural(reglaDummy, texto))
  }

  return diagnosticos
}

export async function evaluarReglasPorCategoria(
  registro: RegistroReglas,
  categoria: CategoriaRegla,
  texto: string
): Promise<Diagnostico[]> {
  await inicializarDiccionario()

  const reglasCategoria = registro.porCategoria.get(categoria)
  if (!reglasCategoria) return []

  const diagnosticos: Diagnostico[] = []

  for (const regla of reglasCategoria) {
    if (!regla.habilitada) continue

    const evaluador = EVALUADORES[regla.tipo]
    if (!evaluador) continue

    const resultados = evaluador(regla, texto)
    diagnosticos.push(...resultados)
  }

  return diagnosticos
}
