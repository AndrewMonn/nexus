'use client'

/**
 * Página principal de NEXUS_WRITE.
 *
 * Componente cliente que orquesta toda la interfaz:
 * - Estado de texto, modo de revisión, sugerencias, procesamiento
 * - Comunicación con `/api/analizar` vía fetch
 * - Gestión de sugerencias: selección, integración, preservación
 * - Navegación por pestañas en mobile (Editor / Sugerencias)
 *
 * Flujo:
 * 1. Usuario escribe o carga texto de prueba
 * 2. Selecciona modo (Consciente o Fluido)
 * 3. Presiona "Analizar" → POST /api/analizar
 * 4. Recibe sugerencias posicionadas + texto corregido
 * 5. En modo Fluido, aplica correcciones ortográficas automáticamente
 * 6. En modo Consciente, usuario revisa cada sugerencia individualmente
 */

import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { Sparkles, PenLine, MessageSquareText } from 'lucide-react'
import { cn, encontrarCoincidencias, segmentarTexto } from '@/app/lib/utilidades'
import { SelectorModo } from '@/app/components/SelectorModo'
import { PanelEscritura } from '@/app/components/PanelEscritura'
import { PanelSugerencias } from '@/app/components/PanelSugerencias'
import { ENDPOINT_ANALISIS } from '@/app/motor/configuracion'
import type { Sugerencia, ModoRevision, ResultadoAnalisis } from '@/app/tipos'

/** Pestaña activa en layout mobile: editor o sugerencias. */
type PestanaMobile = 'editor' | 'sugerencias'

/** Texto de ejemplo con errores intencionados para demostrar el sistema. */
const TEXTO_PRUEBA =
  'Buenas tardes. Vamos a hacerle un escrutinio directo y auditarlo. Consideramos que esta fino el reporte final para la UNETI, esperando la conclucion del proyeccion.'

/**
 * Componente raíz de la aplicación NEXUS_WRITE.
 *
 * Administra 8 estados via useState y 5 valores derivados via useMemo.
 * El fetch a `/api/analizar` se aborta si el usuario inicia otro análisis
 * antes de que termine el anterior (AbortController).
 */
export default function NexusWritePage() {
  const [texto, setTexto] = useState('')
  const [modo, setModo] = useState<ModoRevision>('consciente')
  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([])
  const [procesando, setProcesando] = useState(false)
  const [analisisCompletado, setAnalisisCompletado] = useState(false)
  const [idSeleccionado, setIdSeleccionado] = useState<string | null>(null)
  const [resueltas, setResueltas] = useState<Set<string>>(new Set())
  const [preservadas, setPreservadas] = useState<Set<string>>(new Set())
  const [pestanaActiva, setPestanaActiva] = useState<PestanaMobile>('editor')
  const abortRef = useRef<AbortController | null>(null)

  const idsActivos = useMemo(() => {
    const ids = new Set(sugerencias.map((s) => s.id))
    for (const id of resueltas) ids.delete(id)
    for (const id of preservadas) ids.delete(id)
    return ids
  }, [sugerencias, resueltas, preservadas])

  const ordenSugerencias = useMemo(() => sugerencias.map((s) => s.id), [sugerencias])

  const idsActivosOrdenados = useMemo(
    () => ordenSugerencias.filter((id) => idsActivos.has(id)),
    [idsActivos, ordenSugerencias],
  )

  const indiceActual = useMemo(
    () => (idSeleccionado ? idsActivosOrdenados.indexOf(idSeleccionado) + 1 : 0),
    [idSeleccionado, idsActivosOrdenados],
  )

  const coincidencias = useMemo(
    () => encontrarCoincidencias(texto, sugerencias, idsActivos),
    [texto, sugerencias, idsActivos],
  )

  const segmentos = useMemo(() => segmentarTexto(texto, coincidencias), [texto, coincidencias])

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const cargarTextoPrueba = useCallback(() => {
    abortRef.current?.abort()
    setTexto(TEXTO_PRUEBA)
    setSugerencias([])
    setProcesando(false)
    setAnalisisCompletado(false)
    setIdSeleccionado(null)
    setResueltas(new Set())
    setPreservadas(new Set())
  }, [])

  const analizar = useCallback(async () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setProcesando(true)
    setAnalisisCompletado(false)
    setSugerencias([])
    setIdSeleccionado(null)
    setResueltas(new Set())
    setPreservadas(new Set())

    try {
      const respuesta = await fetch(ENDPOINT_ANALISIS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto, modo }),
        signal: controller.signal,
      })

      if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`)

      const resultado: ResultadoAnalisis & { textoCorregido: string } = await respuesta.json()
      setSugerencias(resultado.sugerencias)
      setAnalisisCompletado(true)

      if (modo === 'fluido' && resultado.sugerencias.length > 0) {
        const aplicables = resultado.sugerencias
          .filter((s) => s.textoCorregido && s.textoCorregido !== s.textoOriginal)
          .map((s) => s.id)
        if (aplicables.length > 0) {
          setTexto(resultado.textoCorregido)
          setResueltas(new Set(aplicables))
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        console.error('Error en análisis:', err)
      }
    } finally {
      setProcesando(false)
    }
  }, [texto, modo])

  const editar = useCallback(() => {
    abortRef.current?.abort()
    setProcesando(false)
    setAnalisisCompletado(false)
    setSugerencias([])
    setIdSeleccionado(null)
  }, [])

  const siguienteId = useMemo(() => {
    if (!idSeleccionado) return null
    const idx = idsActivosOrdenados.indexOf(idSeleccionado)
    return idx < idsActivosOrdenados.length - 1 ? idsActivosOrdenados[idx + 1] : null
  }, [idSeleccionado, idsActivosOrdenados])

  const integrar = useCallback(() => {
    if (!idSeleccionado) return
    const s = sugerencias.find((sg) => sg.id === idSeleccionado)
    if (!s) return
    setTexto((prev) => prev.replace(s.textoOriginal, s.textoCorregido))
    setResueltas((prev) => new Set(prev).add(idSeleccionado))
    setIdSeleccionado(siguienteId)
  }, [idSeleccionado, sugerencias, siguienteId])

  const preservar = useCallback(() => {
    if (!idSeleccionado) return
    setPreservadas((prev) => new Set(prev).add(idSeleccionado))
    setIdSeleccionado(siguienteId)
  }, [idSeleccionado, siguienteId])

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-emerald-500/30">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.06)_0%,_transparent_60%)] pointer-events-none" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-4 pb-20 pt-4 lg:pb-4">
        {/* Encabezado */}
        <header className="mb-4 border-b border-zinc-800 pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600/20 ring-1 ring-emerald-500/30">
                <Sparkles className="h-4 w-4 text-emerald-400" />
              </div>
              <div>
                <span className="text-lg font-semibold tracking-tight text-zinc-100">
                  NEXUS<span className="text-emerald-400">_</span>WRITE
                </span>
                <p className="text-[11px] text-zinc-500 leading-tight">
                  Asistente de escritura soberano — privacidad local, sin juicios
                </p>
              </div>
            </div>
            <SelectorModo modo={modo} alCambiarModo={setModo} />
          </div>
        </header>

        {/* Contenido principal */}
        <div className="flex flex-1 flex-col gap-4 lg:flex-row">
          {/* Panel de escritura — visible en todos los breakpoints */}
          <div
            className={cn(
              'w-full lg:w-3/5',
              pestanaActiva !== 'editor' && 'hidden lg:block',
            )}
          >
            <PanelEscritura
              texto={texto}
              alCambiarTexto={setTexto}
              procesando={procesando}
              analisisCompletado={analisisCompletado}
              idsActivos={idsActivos}
              idSeleccionado={idSeleccionado}
              segmentos={segmentos}
              alCargarTextoPrueba={cargarTextoPrueba}
              alAnalizar={analizar}
              alEditar={editar}
              alSeleccionarSugerencia={setIdSeleccionado}
              alDeseleccionar={() => setIdSeleccionado(null)}
              resueltas={resueltas.size}
              preservadas={preservadas.size}
            />
          </div>

          {/* Panel de sugerencias — visible en todos los breakpoints */}
          <div
            className={cn(
              'w-full lg:w-2/5',
              pestanaActiva !== 'sugerencias' && 'hidden lg:block',
            )}
          >
            <PanelSugerencias
              analisisCompletado={analisisCompletado}
              sugerenciasActivas={sugerencias.filter((s) => idsActivos.has(s.id))}
              idSeleccionado={idSeleccionado}
              totalSugerencias={sugerencias.length}
              indiceActual={indiceActual}
              alIntegrar={integrar}
              alPreservar={preservar}
            />
          </div>
        </div>
      </div>

      {/* Barra de tabs — solo mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-50 flex border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-sm lg:hidden">
        <button
          onClick={() => setPestanaActiva('editor')}
          className={cn(
            'flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors',
            pestanaActiva === 'editor'
              ? 'text-emerald-400'
              : 'text-zinc-500 hover:text-zinc-300',
          )}
        >
          <PenLine className="h-4 w-4" />
          Editor
        </button>
        <button
          onClick={() => setPestanaActiva('sugerencias')}
          className={cn(
            'flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors',
            pestanaActiva === 'sugerencias'
              ? 'text-emerald-400'
              : 'text-zinc-500 hover:text-zinc-300',
          )}
        >
          <MessageSquareText className="h-4 w-4" />
          Sugerencias
          {sugerencias.filter((s) => idsActivos.has(s.id)).length > 0 && (
            <span className="absolute right-1/2 top-2 ml-4 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
              {sugerencias.filter((s) => idsActivos.has(s.id)).length}
            </span>
          )}
        </button>
      </nav>
    </div>
  )
}
