# NEXUS_WRITE

Prototipo de alta fidelidad de un asistente de escritura soberano, diseñado bajo los principios de la Agencia de Inteligencia Sistémica (AIS). Procesamiento 100% local, sin extracción de datos, sin score numérico, con justificación pedagógica.

**Estado actual: demo funcional.** Las sugerencias se generan a partir de datos mock para demostrar los tres flujos críticos del sistema. La integración con un motor de análisis lingüístico real está planificada para fases posteriores.

## Requisitos

- Node.js 18+
- npm

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

## Producción

```bash
npm run build
npm start
```

## Tecnologías

- Next.js 16 (App Router)
- TypeScript
- React 19
- Tailwind CSS v4
- Framer Motion
- Lucide React

## Documento académico

El reporte `REPORTE_NEXUS_PROTOCOLO_NEXUS.docx` se genera con:

```bash
node scripts/generate-reporte.mjs
```

El archivo generado queda en la carpeta `public/`.

## Flujos del prototipo

1. **Entrada y procesamiento en paralelo**: el usuario escribe o carga texto, el sistema simula el análisis ortográfico y sintáctico local.
2. **Bifurcación de revisión**: Modo Consciente (revisión paso a paso) y Modo Fluido (corrección ortográfica automática).
3. **Panel de Autonomía Cognitiva**: cada sugerencia incluye justificación pedagógica y el usuario decide integrar el cambio o preservar su estilo original.

## Equipo

**Grupo Orange** — UNETI, Nodo de Innovación, Trayecto 3

- Franklin Hernández (C.I. 19.851.568)
- Mariam Ortiz (C.I. 24.222.952)
- Kilmer Hernández (C.I. V-24.757.316)
- Andrés Luna (C.I. 28.152.526)

Formación Sociocrítica III: Creatividad e Innovación.
