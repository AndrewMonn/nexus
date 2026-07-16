"use client";

import { motion } from "framer-motion";
import { Scan, FileText, Sparkles } from "lucide-react";
import { cn } from "@/app/lib/utilidades";
import { SuperposicionAnalisis } from "./SuperposicionAnalisis";
import type { Sugerencia, TipoSugerencia } from "@/app/tipos";

const configuracionTipoVisual: Record<
    TipoSugerencia,
    {
        fondo: string;
        borde: string;
        resaltado: string;
        seleccionado: string;
    }
> = {
    sintaxis: {
        fondo: "bg-amber-100/80 dark:bg-amber-950/40",
        borde: "border-amber-300/50 dark:border-amber-700/50",
        resaltado: "hover:bg-amber-200/80 dark:hover:bg-amber-950/60",
        seleccionado: "ring-2 ring-amber-400 dark:ring-amber-500",
    },
    estilo: {
        fondo: "bg-emerald-100/80 dark:bg-emerald-950/40",
        borde: "border-emerald-300/50 dark:border-emerald-700/50",
        resaltado: "hover:bg-emerald-200/80 dark:hover:bg-emerald-950/60",
        seleccionado: "ring-2 ring-emerald-400 dark:ring-emerald-500",
    },
    ortografia: {
        fondo: "bg-sky-100/80 dark:bg-sky-950/40",
        borde: "border-sky-300/50 dark:border-sky-700/50",
        resaltado: "hover:bg-sky-200/80 dark:hover:bg-sky-950/60",
        seleccionado: "ring-2 ring-sky-400 dark:ring-sky-500",
    },
};

interface SegmentoTexto {
    texto: string;
    sugerencia: Sugerencia | null;
}

interface PropiedadesPanelEscritura {
    texto: string;
    alCambiarTexto: (texto: string) => void;
    procesando: boolean;
    analisisCompletado: boolean;
    idsActivos: Set<string>;
    idSeleccionado: string | null;
    segmentos: SegmentoTexto[];
    alCargarTextoPrueba: () => void;
    alAnalizar: () => void;
    alEditar: () => void;
    alSeleccionarSugerencia: (id: string) => void;
    alDeseleccionar: () => void;
    resueltas: number;
    preservadas: number;
}

export function PanelEscritura({
    texto,
    alCambiarTexto,
    procesando,
    analisisCompletado,
    idsActivos,
    idSeleccionado,
    segmentos,
    alCargarTextoPrueba,
    alAnalizar,
    alEditar,
    alSeleccionarSugerencia,
    alDeseleccionar,
    resueltas,
    preservadas,
}: PropiedadesPanelEscritura) {
    const pasosProcesamiento = [
        {
            clave: "ortografia",
            etiqueta: "Analizando ortografía localmente...",
            completado: procesando || analisisCompletado,
        },
        {
            clave: "sintaxis",
            etiqueta: "Verificando cohesión sintáctica en paralelo...",
            completado: analisisCompletado,
        },
    ];

    return (
        <div className="flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm lg:h-auto">
            {/* Barra de herramientas */}
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
                <button
                    onClick={alCargarTextoPrueba}
                    disabled={procesando}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-40"
                >
                    <FileText className="h-3.5 w-3.5" />
                    Cargar Texto de Prueba
                </button>
                <span className="text-[11px] text-zinc-600">
                    {analisisCompletado
                        ? `${idsActivos.size} sugerencia${idsActivos.size !== 1 ? "s" : ""} activa${idsActivos.size !== 1 ? "s" : ""}`
                        : "Espacio Soberano"}
                </span>
            </div>

            {/* Área de texto */}
            <div className="relative min-h-80 flex-1 p-4">
                {!analisisCompletado && (
                    <textarea
                        value={texto}
                        onChange={(e) => alCambiarTexto(e.target.value)}
                        placeholder="Escribe o carga tu texto para comenzar..."
                        className="h-100 w-full resize-none overflow-y-auto bg-transparent text-base leading-relaxed text-zinc-300 placeholder-zinc-600 outline-none focus:ring-1 focus:ring-emerald-500/30 rounded-lg"
                    />
                )}

                {/* Estado vacío / bienvenida — se muestra detrás del textarea */}
                {!analisisCompletado && !texto && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 p-4"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950/20 ring-1 ring-emerald-800/20">
                            <Sparkles className="h-5 w-5 text-emerald-500/60" />
                        </div>
                        <p className="text-xs text-zinc-600 text-center max-w-[200px] leading-relaxed">
                            Escribe tu texto en el campo de arriba, o{" "}
                            <button
                                onClick={alCargarTextoPrueba}
                                className="pointer-events-auto text-emerald-500/80 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-400 transition-colors"
                            >
                                carga uno de prueba
                            </button>
                        </p>
                    </motion.div>
                )}

                {/* Texto con resaltado */}
                {analisisCompletado && (
                    <div
                        onClick={alDeseleccionar}
                        className="h-full cursor-default text-base leading-relaxed text-zinc-300"
                    >
                        {segmentos.map((seg, i) =>
                            seg.sugerencia ? (
                                <span
                                    key={i}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        alSeleccionarSugerencia(
                                            seg.sugerencia!.id,
                                        );
                                    }}
                                    className={cn(
                                        "relative cursor-pointer rounded-sm border-b-2 px-0.5 py-0.5 transition-all duration-200",
                                        configuracionTipoVisual[
                                            seg.sugerencia.tipo
                                        ].fondo,
                                        configuracionTipoVisual[
                                            seg.sugerencia.tipo
                                        ].borde,
                                        configuracionTipoVisual[
                                            seg.sugerencia.tipo
                                        ].resaltado,
                                        idSeleccionado === seg.sugerencia.id &&
                                            configuracionTipoVisual[
                                                seg.sugerencia.tipo
                                            ].seleccionado,
                                    )}
                                >
                                    {seg.texto}
                                </span>
                            ) : (
                                <span key={i}>{seg.texto}</span>
                            ),
                        )}
                    </div>
                )}

                {/* Superposición de análisis */}
                <SuperposicionAnalisis
                    visible={procesando}
                    pasos={pasosProcesamiento}
                />
            </div>

            {/* Barra de acciones inferior */}
            <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-3">
                <button
                    onClick={analisisCompletado ? alEditar : alAnalizar}
                    disabled={
                        procesando || (!analisisCompletado && !texto.trim())
                    }
                    className={cn(
                        "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-all duration-200",
                        analisisCompletado
                            ? "bg-zinc-700 text-zinc-400 hover:bg-zinc-600"
                            : "bg-emerald-600 text-white hover:bg-emerald-500 active:bg-emerald-700",
                        (procesando ||
                            (!analisisCompletado && !texto.trim())) &&
                            "opacity-40 cursor-not-allowed",
                    )}
                >
                    <Scan
                        className={cn("h-4 w-4", procesando && "animate-pulse")}
                    />
                    {procesando
                        ? "Procesando..."
                        : analisisCompletado
                          ? "Editar Texto"
                          : "Analizar Texto"}
                </button>

                {analisisCompletado && (
                    <div className="text-xs text-zinc-600">
                        {resueltas > 0 && (
                            <span className="text-emerald-500">
                                {resueltas} corregida
                                {resueltas !== 1 ? "s" : ""} automáticamente
                            </span>
                        )}
                        {resueltas > 0 && preservadas > 0 && <span>, </span>}
                        {preservadas > 0 && (
                            <span className="text-amber-500">
                                {preservadas} preservada
                                {preservadas !== 1 ? "s" : ""}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
