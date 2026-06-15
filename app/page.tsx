'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Scan,
  BookOpen,
  CheckCircle2,
  XCircle,
  Brain,
  Languages,
  SpellCheck,
  FileText,
  Sparkles,
  Zap,
  Search,
} from 'lucide-react';

// ─── Mock Data ───

interface Suggestion {
  id: string;
  originalText: string;
  suggestedText: string;
  type: 'syntax' | 'idiom' | 'orthography';
  justification: string;
}

const mockSuggestions: Suggestion[] = [
  {
    id: 's1',
    originalText: 'hacerle un escrutinio directo y auditarlo',
    suggestedText: 'auditarlo y evaluar su comportamiento observable',
    type: 'syntax',
    justification:
      'Se sugiere reestructurar para evitar la redundancia sintáctica. Tu idea original es sólida, pero esta variante optimiza la fluidez de lectura internacional.',
  },
  {
    id: 's2',
    originalText: 'esta fino',
    suggestedText: 'el reporte es técnicamente viable',
    type: 'idiom',
    justification:
      "Identificamos el modismo regional 'está fino'. Tu identidad cultural es totalmente soberana y válida; se sugiere una alternativa formal solo si el documento está dirigido a un entorno académico estricto.",
  },
  {
    id: 's3',
    originalText: 'conclucion del proyeccion',
    suggestedText: 'conclusión de la proyección',
    type: 'orthography',
    justification:
      'Corrección ortográfica estándar y concordancia de género. El software corrige el error tipográfico evidente de inmediato para agilizar tu flujo.',
  },
];

const sampleUserText =
  'Buenas tardes. Vamos a hacerle un escrutinio directo y auditarlo. Consideramos que esta fino el reporte final para la UNETI, esperando la conclucion del proyeccion.';

// ─── Types ───

type ProcessingStep = 'idle' | 'orthography' | 'syntax' | 'complete';
type ReviewMode = 'conscious' | 'fluid';

// ─── Config ───

const typeConfig = {
  syntax: {
    label: 'Sintaxis',
    bg: 'bg-amber-100/80 dark:bg-amber-950/40',
    border: 'border-amber-300/50 dark:border-amber-700/50',
    badge: 'bg-amber-200 dark:bg-amber-800/60 text-amber-800 dark:text-amber-200',
    hover: 'hover:bg-amber-200/80 dark:hover:bg-amber-950/60',
    selected: 'ring-2 ring-amber-400 dark:ring-amber-500',
    icon: Brain,
  },
  idiom: {
    label: 'Identidad Regional',
    bg: 'bg-emerald-100/80 dark:bg-emerald-950/40',
    border: 'border-emerald-300/50 dark:border-emerald-700/50',
    badge: 'bg-emerald-200 dark:bg-emerald-800/60 text-emerald-800 dark:text-emerald-200',
    hover: 'hover:bg-emerald-200/80 dark:hover:bg-emerald-950/60',
    selected: 'ring-2 ring-emerald-400 dark:ring-emerald-500',
    icon: Languages,
  },
  orthography: {
    label: 'Ortografía',
    bg: 'bg-sky-100/80 dark:bg-sky-950/40',
    border: 'border-sky-300/50 dark:border-sky-700/50',
    badge: 'bg-sky-200 dark:bg-sky-800/60 text-sky-800 dark:text-sky-200',
    hover: 'hover:bg-sky-200/80 dark:hover:bg-sky-950/60',
    selected: 'ring-2 ring-sky-400 dark:ring-sky-500',
    icon: SpellCheck,
  },
};

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}

// ─── Text Segmentation ───

interface Match {
  start: number;
  end: number;
  suggestion: Suggestion;
}

function findMatches(text: string, suggestions: Suggestion[], activeIds: Set<string>): Match[] {
  const matches: Match[] = [];
  for (const s of suggestions) {
    if (!activeIds.has(s.id)) continue;
    const idx = text.indexOf(s.originalText);
    if (idx !== -1) {
      matches.push({ start: idx, end: idx + s.originalText.length, suggestion: s });
    }
  }
  matches.sort((a, b) => a.start - b.start);
  const filtered: Match[] = [];
  let lastEnd = 0;
  for (const m of matches) {
    if (m.start >= lastEnd) {
      filtered.push(m);
      lastEnd = m.end;
    }
  }
  return filtered;
}

interface TextSegment {
  text: string;
  suggestion: Suggestion | null;
}

function segmentText(text: string, matches: Match[]): TextSegment[] {
  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start > cursor) {
      segments.push({ text: text.slice(cursor, m.start), suggestion: null });
    }
    segments.push({ text: text.slice(m.start, m.end), suggestion: m.suggestion });
    cursor = m.end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), suggestion: null });
  }
  return segments;
}

// ─── Main Component ───

export default function NexusWritePage() {
  const [text, setText] = useState('');
  const [processingStep, setProcessingStep] = useState<ProcessingStep>('idle');
  const [reviewMode, setReviewMode] = useState<ReviewMode>('conscious');
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(new Set());
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const reviewModeRef = useRef(reviewMode);
  reviewModeRef.current = reviewMode;

  const isAnalysisDone = processingStep === 'complete';
  const isProcessing = processingStep !== 'idle' && !isAnalysisDone;

  // ─── Derived State ───

  const activeIds = useMemo(() => {
    const ids = new Set(mockSuggestions.map((s) => s.id));
    for (const id of resolvedIds) ids.delete(id);
    for (const id of dismissedIds) ids.delete(id);
    return ids;
  }, [resolvedIds, dismissedIds]);

  const suggestionOrder = useMemo(() => mockSuggestions.map((s) => s.id), []);

  const activeOrderedIds = useMemo(
    () => suggestionOrder.filter((id) => activeIds.has(id)),
    [activeIds, suggestionOrder],
  );

  const selectedSuggestion = useMemo(
    () => mockSuggestions.find((s) => s.id === selectedId) ?? null,
    [selectedId],
  );

  const currentIndex = useMemo(
    () => (selectedId ? activeOrderedIds.indexOf(selectedId) + 1 : 0),
    [selectedId, activeOrderedIds],
  );
  const totalActive = activeOrderedIds.length;

  const matches = useMemo(() => findMatches(text, mockSuggestions, activeIds), [text, activeIds]);
  const segments = useMemo(() => segmentText(text, matches), [text, matches]);

  // ─── Cleanup ───

  useEffect(() => {
    return () => timersRef.current.forEach(clearTimeout);
  }, []);

  // ─── Auto-resolve orthography in fluid mode ───

  useEffect(() => {
    if (reviewMode === 'fluid' && isAnalysisDone && activeIds.has('s3')) {
      const s3 = mockSuggestions.find((s) => s.id === 's3')!;
      setText((prev) => prev.replace(s3.originalText, s3.suggestedText));
      setResolvedIds((prev) => new Set(prev).add('s3'));
    }
  }, [reviewMode, isAnalysisDone, activeIds]);

  // ─── Handlers ───

  const startAnalysis = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setProcessingStep('orthography');
    setResolvedIds(new Set());
    setDismissedIds(new Set());
    setSelectedId(null);

    const t1 = setTimeout(() => setProcessingStep('syntax'), 500);
    const t2 = setTimeout(() => {
      if (reviewModeRef.current === 'fluid') {
        const s3 = mockSuggestions.find((s) => s.id === 's3')!;
        setText((prev) => prev.replace(s3.originalText, s3.suggestedText));
        setResolvedIds(new Set(['s3']));
      }
      setProcessingStep('complete');
    }, 1100);

    timersRef.current = [t1, t2];
  }, []);

  const loadSampleText = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setText(sampleUserText);
    setProcessingStep('idle');
    setResolvedIds(new Set());
    setDismissedIds(new Set());
    setSelectedId(null);
  }, []);

  const advanceToNext = useCallback(() => {
    if (!selectedId) return null;
    const idx = activeOrderedIds.indexOf(selectedId);
    return idx < activeOrderedIds.length - 1 ? activeOrderedIds[idx + 1] : null;
  }, [selectedId, activeOrderedIds]);

  const handleIntegrate = useCallback(() => {
    if (!selectedId) return;
    const suggestion = mockSuggestions.find((s) => s.id === selectedId);
    if (!suggestion) return;

    setText((prev) => prev.replace(suggestion.originalText, suggestion.suggestedText));
    setResolvedIds((prev) => new Set(prev).add(selectedId));
    setSelectedId(advanceToNext);
  }, [selectedId, advanceToNext]);

  const handlePreserve = useCallback(() => {
    if (!selectedId) return;
    setDismissedIds((prev) => new Set(prev).add(selectedId));
    setSelectedId(advanceToNext);
  }, [selectedId, advanceToNext]);

  const handleHighlightClick = useCallback((suggestionId: string) => {
    setSelectedId(suggestionId);
  }, []);

  const handleTextAreaClick = useCallback(() => {
    setSelectedId(null);
  }, []);

  const goToEditMode = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setProcessingStep('idle');
    setSelectedId(null);
  }, []);

  // ─── Processing Steps ───

  const processingSteps = [
    {
      key: 'orthography',
      label: 'Analizando ortografía localmente...',
      done: processingStep !== 'idle',
    },
    {
      key: 'syntax',
      label: 'Verificando cohesión sintáctica en paralelo...',
      done: processingStep === 'syntax' || isAnalysisDone,
    },
  ];

  const TypeIcon = selectedSuggestion ? typeConfig[selectedSuggestion.type].icon : null;

  // ─── Render ───

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-emerald-500/30">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.06)_0%,_transparent_60%)] pointer-events-none" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-4">
        {/* ── Header ── */}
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

            <div className="flex flex-col items-end gap-1">
              <div className="flex rounded-lg border border-zinc-700 bg-zinc-800 p-0.5">
                <button
                  onClick={() => setReviewMode('conscious')}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all',
                    reviewMode === 'conscious'
                      ? 'bg-zinc-900 text-zinc-100 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-300',
                  )}
                >
                  <Brain className="h-3.5 w-3.5" />
                  Consciente
                </button>
                <button
                  onClick={() => setReviewMode('fluid')}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all',
                    reviewMode === 'fluid'
                      ? 'bg-zinc-900 text-zinc-100 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-300',
                  )}
                >
                  <Zap className="h-3.5 w-3.5" />
                  Fluido
                </button>
              </div>
              <p className="text-[10px] text-zinc-600 leading-tight text-right max-w-48">
                {reviewMode === 'conscious'
                  ? 'Revisión paso a paso: analizás cada sugerencia antes de aplicarla.'
                  : 'Automático: errores ortográficos se corrigen al instante.'}
              </p>
            </div>
          </div>
        </header>

        {/* ── Main Content ── */}
        <div className="flex flex-1 gap-4">
          {/* ── Left Panel: Sovereign Workspace ── */}
          <div className="flex w-full flex-col lg:w-3/5">
            <div className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm">
              {/* Toolbar */}
              <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
                <button
                  onClick={loadSampleText}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-40"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Cargar Texto de Prueba
                </button>
                <span className="text-[11px] text-zinc-600">
                  {isAnalysisDone
                    ? `${activeIds.size} sugerencia${activeIds.size !== 1 ? 's' : ''} activa${activeIds.size !== 1 ? 's' : ''}`
                    : 'Espacio Soberano'}
                </span>
              </div>

              {/* Text Area */}
              <div className="relative min-h-[320px] flex-1 p-4">
                {!isAnalysisDone && text && (
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Escribe o carga tu texto para comenzar..."
                    className="h-full w-full resize-none overflow-y-auto bg-transparent text-base leading-relaxed text-zinc-300 placeholder-zinc-600 outline-none focus:ring-1 focus:ring-emerald-500/30 rounded-lg"
                  />
                )}

                {/* Welcome / empty state */}
                {!isAnalysisDone && !text && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex h-full flex-col items-center justify-center gap-4"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-950/30 ring-1 ring-emerald-800/30">
                      <Sparkles className="h-6 w-6 text-emerald-400" />
                    </div>
                    <div className="text-center">
                      <h3 className="text-sm font-medium text-zinc-300">
                        Bienvenido a NEXUS_WRITE
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500 max-w-xs">
                        Asistente de escritura soberano, privado y sin juicios.
                        Tus datos nunca salen de este dispositivo.
                      </p>
                    </div>
                    <button
                      onClick={loadSampleText}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-emerald-500"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Cargar texto de prueba
                    </button>
                    <p className="text-[10px] text-zinc-700 text-center max-w-[220px] leading-relaxed">
                      O simplemente escribí tu texto arriba y analizalo.
                    </p>
                  </motion.div>
                )}

                {isAnalysisDone && (
                  <div
                    onClick={handleTextAreaClick}
                    className="h-full cursor-default text-base leading-relaxed text-zinc-300"
                  >
                    {segments.map((seg, i) =>
                      seg.suggestion ? (
                        <span
                          key={i}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleHighlightClick(seg.suggestion!.id);
                          }}
                          className={cn(
                            'relative cursor-pointer rounded-sm border-b-2 px-0.5 py-0.5 transition-all duration-200',
                            typeConfig[seg.suggestion.type].bg,
                            typeConfig[seg.suggestion.type].border,
                            typeConfig[seg.suggestion.type].hover,
                            selectedId === seg.suggestion.id &&
                              typeConfig[seg.suggestion.type].selected,
                          )}
                        >
                          {seg.text}
                        </span>
                      ) : (
                        <span key={i}>{seg.text}</span>
                      ),
                    )}
                  </div>
                )}

                {/* Processing overlay */}
                <AnimatePresence>
                  {isProcessing && (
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
                        {processingSteps.map((step) => (
                          <motion.div
                            key={step.key}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: step.done ? 1 : 0.4, x: 0 }}
                            transition={{ duration: 0.3 }}
                            className="flex items-center gap-1.5"
                          >
                            <CheckCircle2
                              className={cn(
                                'h-3.5 w-3.5 transition-colors duration-300',
                                step.done ? 'text-emerald-500' : 'text-zinc-600',
                              )}
                            />
                            {step.label}
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom action bar */}
              <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-3">
                <button
                  onClick={isAnalysisDone ? goToEditMode : startAnalysis}
                  disabled={isProcessing || (!isAnalysisDone && !text.trim())}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-all duration-200',
                    isAnalysisDone
                      ? 'bg-zinc-700 text-zinc-400 hover:bg-zinc-600'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500 active:bg-emerald-700',
                    (isProcessing || (!isAnalysisDone && !text.trim())) && 'opacity-40 cursor-not-allowed',
                  )}
                >
                  <Scan className={cn('h-4 w-4', isProcessing && 'animate-pulse')} />
                  {isProcessing
                    ? 'Procesando...'
                    : isAnalysisDone
                      ? 'Editar Texto'
                      : 'Analizar Texto Localmente'}
                </button>

                {isAnalysisDone && (
                  <div className="text-xs text-zinc-600">
                    {resolvedIds.size > 0 && (
                      <span className="text-emerald-500">
                        {resolvedIds.size} corregida{resolvedIds.size !== 1 ? 's' : ''}{' '}
                        automáticamente
                      </span>
                    )}
                    {resolvedIds.size > 0 && dismissedIds.size > 0 && <span>, </span>}
                    {dismissedIds.size > 0 && (
                      <span className="text-amber-500">
                        {dismissedIds.size} preservada{dismissedIds.size !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Right Panel: Cognitive Autonomy Panel ── */}
          <div className="hidden lg:flex lg:w-2/5">
            <div className="flex w-full flex-col rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm">
              <div className="border-b border-zinc-800 px-4 py-2.5">
                <span className="text-xs font-medium tracking-wider text-zinc-500 uppercase">
                  Panel de Autonomía Cognitiva
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {/* Completion State — todas las sugerencias revisadas */}
                {!selectedSuggestion && isAnalysisDone && activeIds.size === 0 && (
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

                {/* No se encontraron sugerencias en el texto */}
                {!selectedSuggestion &&
                  isAnalysisDone &&
                  matches.length === 0 &&
                  activeIds.size > 0 && (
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
                          El asistente demo reconoce frases específicas del texto de
                          prueba. Cargalo para ver NEXUS_WRITE en acción.
                        </p>
                      </div>
                      <button
                        onClick={loadSampleText}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-emerald-500"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Cargar texto de prueba
                      </button>
                    </motion.div>
                  )}

                {/* Hay sugerencias, esperando clic del usuario */}
                {!selectedSuggestion && isAnalysisDone && matches.length > 0 && (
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
                        {matches.length} sugerencia{matches.length !== 1 ? 's' : ''} encontrada{matches.length !== 1 ? 's' : ''}
                      </p>
                      <p className="text-xs text-zinc-600">
                        Hacé clic en una palabra resaltada para ver los detalles.
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Empty State — bienvenida */}
                {!selectedSuggestion && !isAnalysisDone && (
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
                      <p className="text-xs text-zinc-600">Escribe con confianza.</p>
                    </div>
                  </motion.div>
                )}

                {/* Suggestion Detail */}
                {selectedSuggestion && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-4"
                  >
                    {totalActive > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-zinc-600">
                          Sugerencia {currentIndex} de {totalActive}
                        </span>
                        <div className="flex gap-1">
                          {activeOrderedIds.map((id) => (
                            <div
                              key={id}
                              className={cn(
                                'h-1.5 w-1.5 rounded-full transition-colors',
                                id === selectedId ? 'bg-emerald-500' : 'bg-zinc-700',
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
                          typeConfig[selectedSuggestion.type].badge,
                        )}
                      >
                        {TypeIcon && <TypeIcon className="h-3 w-3" />}
                        {typeConfig[selectedSuggestion.type].label}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs text-zinc-600">Texto original:</span>
                      <p className="mt-0.5 rounded-lg bg-zinc-800/50 px-3 py-2 text-sm text-zinc-400 line-through">
                        {selectedSuggestion.originalText}
                      </p>
                    </div>

                    <div>
                      <span className="text-xs text-zinc-600">Sugerencia:</span>
                      <p className="mt-0.5 rounded-lg bg-emerald-950/30 px-3 py-2 text-sm text-emerald-300 ring-1 ring-emerald-800/50">
                        {selectedSuggestion.suggestedText}
                      </p>
                    </div>

                    <div className="flex-1">
                      <span className="text-xs text-zinc-600">Justificación Soberana:</span>
                      <p className="mt-0.5 text-sm leading-relaxed text-zinc-400">
                        {selectedSuggestion.justification}
                      </p>
                    </div>

                    <div className="border-t border-zinc-800" />

                    <div className="flex gap-2">
                      <button
                        onClick={handleIntegrate}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-500 active:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Integrar Cambio
                      </button>
                      <button
                        onClick={handlePreserve}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2 text-sm font-medium text-zinc-300 shadow-sm transition-all hover:bg-zinc-700 hover:text-zinc-100 active:bg-zinc-600"
                      >
                        <XCircle className="h-4 w-4" />
                        Preservar Estilo Original
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
