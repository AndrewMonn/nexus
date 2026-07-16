# NEXUS_WRITE

**Asistente de Escritura Soberano** — Alternativa ética a Grammarly con análisis lingüístico 100% local.

> Proyecto académico · Formación Sociocrítica III: Creatividad e Innovación · Trayecto 3 · UNETI
> Nodo de Innovación: **Grupo Orange** · Licencia MIT

---

## Tabla de contenidos

1. [Descripción del proyecto](#1-descripción-del-proyecto)
2. [Contexto académico](#2-contexto-académico)
3. [Principios de diseño](#3-principios-de-diseño)
4. [Arquitectura del sistema](#4-arquitectura-del-sistema)
5. [Motor de análisis lingüístico](#5-motor-de-análisis-lingüístico)
6. [Interfaz de usuario](#6-interfaz-de-usuario)
7. [Modos de revisión](#7-modos-de-revisión)
8. [Infraestructura técnica](#8-infraestructura-técnica)
9. [Instalación y ejecución](#9-instalación-y-ejecución)
10. [Estructura del repositorio](#10-estructura-del-repositorio)
11. [Dependencias](#11-dependencias)
12. [PWA y funcionamiento sin conexión](#12-pwa-y-funcionamiento-sin-conexión)
13. [Flujo del sistema](#13-flujo-del-sistema)
14. [Comparación con Grammarly](#14-comparación-con-grammarly)
15. [Cobertura lingüística](#15-cobertura-lingüística)
16. [Pruebas](#16-pruebas)
17. [Equipo](#17-equipo)
18. [Licencia](#18-licencia)

---

## 1. Descripción del proyecto

NEXUS_WRITE es un asistente de escritura soberano diseñado como alternativa ética a Grammarly (Grammarly Inc.). A diferencia de las herramientas comerciales que extraen texto privado a servidores externos, imponen estándares lingüísticos anglosajones y generan dependencia cognitiva mediante scores numéricos punitivos, NEXUS_WRITE opera con los siguientes principios fundamentales:

- **Procesamiento 100% local**: todo el análisis lingüístico se ejecuta en el navegador del usuario y en el servidor local de la aplicación. Ningún dato se transmite a servicios externos.
- **Sin extracción de datos**: el texto del usuario nunca sale de su dispositivo. No hay cuentas de usuario, no hay telemetría, no hay rastreo.
- **Sin scores numéricos punitivos**: no existe un puntaje que cuantifique la "calidad" de la escritura. Cada sugerencia se presenta con una justificación pedagógica que explica el porqué del cambio propuesto.
- **Soberanía lingüística**: el sistema valida y respeta las variantes regionales del español, incluyendo modismos y construcciones propias del español latinoamericano, sin penalizarlas como errores.
- **Autonomía cognitiva**: el usuario conserva el control último sobre cada decisión lingüística. Puede integrar o preservar cada sugerencia según su criterio personal.

**Estado actual**: motor de análisis lingüístico v2 completamente funcional, basado en recursos externos declarativos (reglas JSON y explicaciones JSON). El sistema detecta y corrige errores ortográficos, confusión de letras, errores de acentuación, errores gramaticales, problemas de puntuación, problemas de estilo y regionalismos, generando sugerencias posicionadas con justificaciones pedagógicas en español neutro.

---

## 2. Contexto académico

NEXUS_WRITE fue desarrollado en el marco de la asignatura **Formación Sociocrítica III: Creatividad e Innovación**, correspondiente al Trayecto 3 de la **Universidad Nacional Experimental de las Telecomunicaciones e Informática (UNETI)**, Venezuela.

El proyecto se inscribe dentro de la metodología **AIS (Agencia de Inteligencia Sistémica)** como un ejercicio de infiltración tecnológica: un análisis crítico del software comercial Grammarly seguido de la construcción de una alternativa ética, local y pedagógica que devuelve al usuario la soberanía sobre su proceso de escritura.

### Marco metodológico AIS

Las herramientas AIS utilizadas en el desarrollo del proyecto son:

- **Inception Canvas**: define la identidad ontológica del artefacto (qué es, qué no es, qué hace, qué no hace).
- **Oráculo Lateral**: aplica cartas disruptivas para romper patrones de diseño coloniales. Se utilizó la **Carta de la Soberanía** como herramienta principal.
- **Matriz de Flujo Kanban**: gestiona el flujo de valor con la Regla de Oro WIP=2.

### Motivación: las fallas de Grammarly

El análisis de Grammarly identificó cuatro fallas fundamentales que motivan la construcción de NEXUS_WRITE:

1. **Fuga de privacidad**: cada texto ingresado se transmite en tiempo real a servidores en Estados Unidos, incluyendo correos, tesis, contratos y comunicaciones personales.
2. **Penalización de la identidad lingüística**: el algoritmo impone un estándar único basado en el inglés académico estadounidense, penalizando construcciones válidas del español latinoamericano.
3. **Dependencia cognitiva por diseño**: el Grammarly Score genera ansiedad y una relación de dependencia donde el usuario escribe para complacer al algoritmo, no para comunicar sus ideas.
4. **Extracción sin valor pedagógico**: Grammarly corrige pero no explica. Las sugerencias se presentan como imperativos, no como oportunidades de aprendizaje.

NEXUS_WRITE responde a cada una de estas fallas con soluciones concretas y verificables.

---

## 3. Principios de diseño

### AIS-Inception Canvas

| Dimensión | Definición |
|-----------|-----------|
| **ES** | Un asistente de escritura local, ético y de código abierto para la emancipación cognitiva, diseñado bajo principios de soberanía tecnológica y privacidad radical. |
| **NO ES** | Un clon de Grammarly ni un software comercial genérico que actúe como extractor de datos o generador de dependencia cognitiva. |
| **HACE** | Analiza ortografía, gramática, sintaxis, puntuación y estilo de forma estrictamente local, ofreciendo justificaciones pedagógicas detalladas y validando modismos y variantes del español latinoamericano. |
| **NO HACE** | No transmite datos a servidores externos, no otorga licencias globales sobre el contenido del usuario, no calcula un score punitivo, no impone estándares lingüísticos anglosajones. |

### Carta de la Soberanía

La aplicación de la Carta de la Soberanía del Oráculo Lateral eliminó sistemáticamente anglicismos técnicos y patrones de diseño coloniales:

| Término comercial (Grammarly) | Equivalente soberano (NEXUS_WRITE) |
|------------------------------|-----------------------------------|
| Score | (no existe) |
| Notifications | Panel de Autonomía Cognitiva |
| Premium / Upgrade | (no existe) |
| Accept all | Integrar Cambio |
| Dismiss | Preservar Estilo Original |
| Corrections | Justificaciones Pedagógicas |

---

## 4. Arquitectura del sistema

NEXUS_WRITE sigue una arquitectura de cliente-servidor dentro de Next.js (App Router), donde el cliente (React) gestiona la interfaz y el servidor (API Routes) ejecuta el motor de análisis lingüístico v2.

### Arquitectura del motor v2

El sistema opera con una arquitectura basada en recursos externos declarativos. Las reglas lingüísticas viven en archivos JSON, nunca en el código:

```
UI (page.tsx)
    ↓
API (POST /api/v2/analizar)
    ↓
Motor (app/motor/)
    ├── cargador.ts      → Carga y valida reglas desde recursos/
    ├── tokenizador.ts   → Segmenta texto en oraciones y tokens
    ├── evaluador.ts     → Ejecuta reglas contra el texto
    ├── priorizador.ts   → Deduplica, resuelve conflictos, ordena
    ├── explicaciones.ts → Vincula explicaciones pedagógicas
    ├── cache.ts         → Cache de RegExp (Map, 1000 entradas)
    └── configuracion.ts → Constantes del motor
    ↓
Recursos (app/recursos/)
    ├── manifest.ts      → Importa 30 reglas + 29 explicaciones
    ├── reglas/          → 30 archivos JSON (6 categorías)
    ├── explicaciones/   → 29 archivos JSON
    └── diccionarios/    → Espacio reservado
    ↓
Core (app/core/)
    └── validacion.ts    → Schemas Zod para Regla y Explicacion
    ↓
Tipos (app/tipos/)
    ├── documento.ts     → Documento, Oracion, Token
    ├── regla.ts         → Regla, CategoriaRegla, TipoPatron
    ├── explicacion.ts   → Explicacion
    ├── resultado.ts     → Diagnostico, ResultadoAnalisisMotor
    └── index.ts         → Re-exports + tipos legacy (Sugerencia, ModoRevision)
```

### Diagrama de arquitectura general

```
┌──────────────────────────────────────────────────────────────┐
│                     NAVEGADOR (Cliente)                       │
│                                                              │
│  ┌──────────────┐  ┌────────────┐  ┌────────────────────┐   │
│  │ PanelEscritura │  │SelectorModo│  │PanelSugerencias    │   │
│  │  (edición)     │  │(consciente/│  │ (autonomía         │   │
│  │                │  │  fluido)   │  │  cognitiva)        │   │
│  └──────┬────────┘  └────────────┘  └────────────────────┘   │
│         │ fetch('/api/v2/analizar')                           │
└─────────┼────────────────────────────────────────────────────┘
          │
┌─────────┼────────────────────────────────────────────────────┐
│         ▼        SERVIDOR (API Route v2)                      │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐   │
│  │           POST /api/v2/analizar                       │   │
│  │                                                       │   │
│  │  1. cargarRecursos()                                  │   │
│  │     → Importa 30 reglas JSON desde manifest           │   │
│  │     → Valida con Zod                                  │   │
│  │     → Construye índices por categoría y prioridad     │   │
│  │                                                       │   │
│  │  2. tokenizarTexto()                                  │   │
│  │     → Segmenta en oraciones y tokens con posiciones   │   │
│  │                                                       │   │
│  │  3. evaluarReglas()                                   │   │
│  │     → Evalúa cada regla: regex, lista, diccionario,   │   │
│  │       contexto, procedimental                         │   │
│  │     → 3 evaluadores procedimentales integrados        │   │
│  │                                                       │   │
│  │  4. priorizarDiagnosticos()                           │   │
│  │     → Deduplica, resuelve conflictos, ordena          │   │
│  │                                                       │   │
│  │  5. vincularExplicaciones()                           │   │
│  │     → Enlaza cada diagnóstico con su explicación      │   │
│  │                                                       │   │
│  │  6. formatearComoSugerencia()                         │   │
│  │     → Convierte al formato compatible con la UI       │   │
│  │                                                       │   │
│  │  7. construirTextoCorregido()                         │   │
│  │     → Aplica correcciones de atrás hacia adelante     │   │
│  └───────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

### Flujo de datos

1. El usuario escribe o carga texto en el **Panel de Escritura**.
2. Al presionar "Analizar", se envía una solicitud `POST` a `/api/v2/analizar` con `{ texto, modo }`.
3. El servidor carga y valida los recursos, tokeniza el texto, ejecuta las reglas, prioriza los diagnósticos y vincula las explicaciones.
4. Se construye el texto corregido completo aplicando todas las correcciones de atrás hacia adelante.
5. La respuesta JSON se envía al cliente, que actualiza la interfaz con sugerencias resaltadas y el panel de autonomía cognitiva.

---

## 5. Motor de análisis lingüístico

El motor de análisis v2 reemplaza los módulos monolíticos del sistema anterior por una arquitectura declarativa basada en recursos externos. Las reglas lingüísticas viven en archivos JSON y el motor únicamente las interpreta.

### Tipos de evaluador

| Evaluador | Tipo | Descripción |
|-----------|------|-------------|
| **Regex** | `regex` | Evalúa expresiones regulares contra el texto con soporte para backreferencias y correcciones por grupo de captura. |
| **Lista** | `lista` | Busca coincidencias exactas contra una lista de términos prohibidos o variantes. |
| **Diccionario** | `diccionario` | Verifica palabras contra el diccionario Hunspell (nspell + dictionary-es) y genera sugerencias por distancia de Levenshtein. |
| **Contexto** | `contexto` | Stub预留 para futuras reglas contextuales. Aún no implementado. |
| **Procedimental** | `procedural` | Evaluadores escritos en código TypeScript para lógica que no puede expresarse en JSON. Actualmente 3 evaluadores procedimentales. |

### Evaluadores procedimentales

| Evaluador | Descripción |
|-----------|-------------|
| **paridad-signos** | Verifica correspondencia entre signos de apertura y cierre: `()`, `[]`, `{}`, `¿?`, `¡!`, comillas simples y dobles. Detecta signos huérfanos. 9 pares soportados. |
| **oraciones-largas** | Detecta oraciones con más de 30 palabras y sugiere dividirlas en oraciones más cortas. |
| **casing** | Detecta y corrige mayúsculas/minúsculas en posiciones incorrectas dentro de palabras (ej: `NoMbre` → `Nombre`). |

### Categorías de reglas

| Categoría | Archivos JSON | Definiciones | Descripción |
|-----------|---------------|-------------|-------------|
| **Ortografía** | 13 | ~20 | Acentuación diacrítica, contracciones, Hunspell, errores tipográficos (3 lotes), confusión B/V, H muda, confusión G/J, confusión S/Z/C, abreviaturas informales, nombres propios, dobles consonantes. |
| **Gramática** | 6 | ~8 | Acuerdo género/número, concordancia sujeto-verbo, concordancia artículo-sustantivo, preposiciones, conjunciones, uso de ser/estar. |
| **Sintaxis** | 2 | ~3 | Acento contextual (regionalismos), oraciones compuestas. |
| **Puntuación** | 4 | ~5 | Mayúsculas post-puntuación, puntuación duplicada, comas, signos de interrogación y exclamación. |
| **Estilo** | 4 | ~5 | Muletillas, redundancias, voz pasiva, sustantivos vagos. |
| **Regionalismos** | 1 | 1 | Detección de voseo (respeto a la variante, no corrección). |

**Total**: 30 archivos de reglas, 49 definiciones de reglas individuales (48 activas, 1 deshabilitada), 3 evaluadores procedimentales. Las verificaciones efectivas de detección suman aproximadamente 52.

### Flujo del motor

1. **Carga** — `cargarRecursos()` importa reglas y explicaciones desde `recursos/manifest.ts`, las valida con Zod, y construye índices por categoría y prioridad.
2. **Tokenización** — `tokenizarTexto()` segmenta el texto en oraciones y tokens con posiciones absolutas.
3. **Evaluación** — `evaluarReglas()` ejecuta cada regla habilitada contra el texto. Para cada regla, selecciona el evaluador correspondiente (regex, lista, diccionario o procedimental). Los 3 evaluadores procedimentales se ejecutan directamente sin depender de archivos JSON.
4. **Priorización** — `priorizarDiagnosticos()` elimina duplicados, resuelve conflictos por posición, y ordena por severidad.
5. **Explicaciones** — `vincularExplicaciones()` enlaza cada diagnóstico con su explicación pedagógica correspondiente.
6. **Formateo** — `formatearComoSugerencia()` convierte diagnósticos al formato `Sugerencia` compatible con la interfaz de usuario.
7. **Texto corregido** — `construirTextoCorregido()` aplica todas las correcciones de atrás hacia adelante (orden inverso de posición) para preservar índices, con protección contra solapamientos.

---

## 6. Interfaz de usuario

### Componentes React

| Componente | Archivo | Líneas | Función |
|------------|---------|--------|---------|
| `PanelEscritura` | `app/components/PanelEscritura.tsx` | 237 | Panel de edición con textarea (pre-análisis) y segmentos de texto resaltados (post-análisis) con bordes coloreados por tipo de sugerencia. Incluye barra de herramientas, botón de carga de texto de prueba y overlay de análisis. |
| `PanelSugerencias` | `app/components/PanelSugerencias.tsx` | 168 | Panel de Autonomía Cognitiva con 5 estados visuales: bienvenida, procesando, sugerencias disponibles, todas revisadas, sin errores. Renderiza tarjetas de sugerencia. |
| `Sugerencia` | `app/components/Sugerencia.tsx` | 136 | Tarjeta individual de sugerencia: insignia por tipo (Brain/Languages/SpellCheck), texto original (tachado), texto corregido (caja verde), justificación pedagógica, botones Integrar/Preservar con área táctil mínima de 44px. |
| `SelectorModo` | `app/components/SelectorModo.tsx` | 61 | Toggle entre Modo Consciente (paso a paso) y Modo Fluido (auto-corrección). Layout compacto para mobile. |
| `SuperposicionAnalisis` | `app/components/SuperposicionAnalisis.tsx` | 74 | Overlay animado durante el análisis con spinner y lista de pasos con indicadores de progreso. Utiliza framer-motion AnimatePresence. |
| `RegistroServiceWorker` | `app/components/RegistroServiceWorker.tsx` | 29 | Registra `/sw.js` en el montaje del componente. No renderiza contenido visible. |

### Codificación de colores por tipo de sugerencia

| Tipo de sugerencia | Color de resaltado | Icono | Significado |
|-------------------|-------------------|-------|-------------|
| Ortografía | Sky (azul claro) | SpellCheck | Errores de escritura, confusión de letras, acentuación, diccionario |
| Sintaxis | Amber (ámbar) | Languages | Errores gramaticales, puntuación, concordancia, signos |
| Estilo | Emerald (esmeralda) | Brain | Mejoras opcionales de claridad y estilo |

### Diseño responsive

- **Mobile-first**: la interfaz prioriza la experiencia en pantallas pequeñas.
- **Navegación por pestañas**: en mobile, el usuario alterna entre "Editor" y "Sugerencias" mediante una barra de navegación fija en la parte inferior.
- **Contador de sugerencias**: badge con el número de sugerencias pendientes en la pestaña de sugerencias.
- **Áreas táctiles**: todos los botones interactivos tienen un área mínima de 44x44px para cumplir con estándares de accesibilidad móvil.

---

## 7. Modos de revisión

### Modo Consciente

Revisión paso a paso donde el usuario examina cada sugerencia individualmente:

1. El usuario escribe o carga texto.
2. Presiona "Analizar" y el sistema procesa el texto.
3. Las sugerencias aparecen resaltadas en el texto con colores por tipo.
4. El usuario hace clic en cada palabra resaltada para ver la sugerencia detallada.
5. Para cada sugerencia, el usuario elige: **Integrar** (aplicar el cambio) o **Preservar** (mantener su escritura original).
6. El proceso continúa hasta que todas las sugerencias sean revisadas.

Este modo fomenta la reflexión activa sobre cada corrección y construye autonomía cognitiva.

### Modo Fluido

Corrección automática de todas las categorías de errores detectados:

1. El usuario escribe o carga texto.
2. Presiona "Analizar" y el sistema procesa el texto.
3. Todas las sugerencias (ortografía, gramática, sintaxis, puntuación y estilo) se aplican automáticamente al texto.
4. El texto corregido se muestra directamente en el editor.
5. El usuario puede revisar los cambios aplicados en el panel de sugerencias.

Este modo es útil para borradores rápidos donde el usuario prioriza la velocidad sobre la revisión detallada. A diferencia de versiones anteriores, el modo Fluido aplica todas las categorías de corrección, no solo las ortográficas.

---

## 8. Infraestructura técnica

### Stack tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Framework | Next.js (App Router) | 16.2.9 |
| Lenguaje | TypeScript | ^5 |
| UI Library | React | 19.2.4 |
| Estilos | Tailwind CSS | v4 |
| Animaciones | Framer Motion | ^12.40.0 |
| Iconos | Lucide React | ^1.18.0 |
| Spell checker | nspell | ^2.1.5 |
| Diccionario español | dictionary-es | ^4.0.0 |
| Distancia Levenshtein | fastest-levenshtein | ^1.0.16 |
| Utilidades CSS | clsx + tailwind-merge | ^2.1.1 / ^3.6.0 |
| Validación de schemas | Zod | ^4.4.3 |
| Framework de testing | Vitest | ^4.1.10 |

### Configuración de TypeScript

- `strict: true` — tipado estricto habilitado.
- Path alias: `@/*` → raíz del proyecto.
- Target: ES2017.
- Module resolution: bundler.
- JSX: react-jsx.
- Resolución de JSON habilitada (`resolveJsonModule`).

### Configuración de ESLint

- Formato flat config (ESLint 9).
- Extiende: `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`.
- Ignora: `.next/`, `out/`, `build/`, `next-env.d.ts`.

### Declaraciones de tipos personalizadas

El archivo `types/declaraciones.d.ts` define tipos TypeScript para dos módulos que no incluyen declaraciones nativas:

- `nspell`: interfaz `NSpell` con métodos `correct()`, `suggest()`, `add()`, `remove()`.
- `dictionary-es`: interfaz `Dictionary` con tipo de retorno para carga lazy.

---

## 9. Instalación y ejecución

### Requisitos previos

- Node.js 18 o superior
- npm

### Instalación

```bash
git clone <url-del-repositorio>
cd nexus
npm install
```

### Desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

### Producción

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

### Pruebas

```bash
npx vitest run
```

### Scripts disponibles

| Script | Comando | Descripción |
|--------|---------|-------------|
| Desarrollo | `npm run dev` | Inicia el servidor de desarrollo con hot reload |
| Build | `npm run build` | Genera el build de producción |
| Start | `npm start` | Inicia el servidor de producción |
| Lint | `npm run lint` | Ejecuta ESLint para verificación de código |
| Test | `npx vitest run` | Ejecuta la suite completa de pruebas |
| Test:watch | `npx vitest` | Ejecuta pruebas en modo observación |
| Test:cobertura | `npx vitest run --coverage` | Ejecuta pruebas con reporte de cobertura (v8) |

---

## 10. Estructura del repositorio

```
nexus/
├── app/
│   ├── api/
│   │   └── v2/
│   │       └── analizar/
│   │           └── route.ts              # Endpoint POST /api/v2/analizar
│   ├── components/
│   │   ├── PanelEscritura.tsx            # Panel de edición de texto
│   │   ├── PanelSugerencias.tsx          # Panel de autonomía cognitiva
│   │   ├── RegistroServiceWorker.tsx     # Registro de service worker
│   │   ├── SelectorModo.tsx              # Selector consciente/fluido
│   │   ├── Sugerencia.tsx                # Tarjeta individual de sugerencia
│   │   └── SuperposicionAnalisis.tsx     # Overlay de procesamiento
│   ├── core/
│   │   ├── index.ts                      # Re-exports del core
│   │   └── validacion.ts                 # Schemas Zod para Regla y Explicacion
│   ├── lib/
│   │   ├── analisis/
│   │   │   └── diccionario.ts            # Wrapper nspell + dictionary-es
│   │   └── utilidades.ts                # cn(), delay(), calcularPosicionEnTexto()
│   ├── motor/
│   │   ├── cache.ts                      # Cache de RegExp (Map, 1000 entradas)
│   │   ├── cargador.ts                   # Carga y validación de recursos
│   │   ├── configuracion.ts              # Constantes del motor
│   │   ├── evaluador.ts                  # Evaluador de reglas + procedimentales
│   │   ├── explicaciones.ts              # Vinculación de explicaciones pedagógicas
│   │   ├── index.ts                      # Re-exports del motor
│   │   ├── priorizador.ts               # Deduplicación, conflictos y priorización
│   │   └── tokenizador.ts               # Segmentación en oraciones y tokens
│   ├── recursos/
│   │   ├── manifest.ts                   # Importa 30 reglas + 29 explicaciones
│   │   ├── reglas/
│   │   │   ├── ortografia/              # 13 archivos JSON
│   │   │   ├── gramatica/               # 6 archivos JSON
│   │   │   ├── sintaxis/                # 2 archivos JSON
│   │   │   ├── puntuacion/              # 4 archivos JSON
│   │   │   ├── estilo/                  # 4 archivos JSON
│   │   │   └── regionalismos/           # 1 archivo JSON
│   │   ├── explicaciones/               # 29 archivos JSON
│   │   └── diccionarios/                # .gitkeep (reservado)
│   ├── tipos/
│   │   ├── documento.ts                  # Documento, Oracion, Token
│   │   ├── explicacion.ts                # Explicacion
│   │   ├── index.ts                      # Re-exports + tipos legacy
│   │   ├── regla.ts                      # Regla, CategoriaRegla, TipoPatron
│   │   └── resultado.ts                  # Diagnostico, ResultadoAnalisisMotor
│   ├── favicon.ico
│   ├── globals.css                       # Estilos globales + Tailwind v4
│   ├── layout.tsx                        # Root layout (Geist fonts, metadata)
│   └── page.tsx                          # Página principal (componente cliente)
├── public/
│   ├── icon-192.svg                      # Icono PWA 192x192
│   ├── icon-512.svg                      # Icono PWA 512x512
│   ├── manifest.json                     # Manifiesto PWA
│   └── sw.js                             # Service Worker (caché offline)
├── tests/
│   ├── aceptacion.test.ts                # Pruebas de aceptación end-to-end
│   ├── cargador.test.ts                  # Pruebas del cargador de recursos
│   ├── evaluador.test.ts                 # Pruebas del evaluador de reglas
│   ├── pipeline.test.ts                  # Pruebas del pipeline completo
│   ├── priorizador.test.ts               # Pruebas de priorización
│   ├── tier2.test.ts                     # Pruebas de segundo nivel
│   ├── tokenizador.test.ts               # Pruebas del tokenizador
│   ├── reglas/                           # fixtures de reglas para pruebas
│   └── rendimiento/                      # benchmarks de rendimiento
├── types/
│   └── declaraciones.d.ts                # Declaraciones TypeScript (nspell, dictionary-es)
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── vitest.config.ts
├── LICENCE                               # MIT License
├── AGENTS.md                             # Guía para agentes de código
├── PLAN_DE_ATAQUE.md                     # Plan de desarrollo por fases
└── README.md                             # Este archivo
```

---

## 11. Dependencias

### Dependencias de producción

| Paquete | Versión | Propósito |
|---------|---------|-----------|
| `next` | 16.2.9 | Framework fullstack (App Router) |
| `react` | 19.2.4 | Biblioteca UI |
| `react-dom` | 19.2.4 | DOM React |
| `nspell` | ^2.1.5 | Corrector ortográfico Hunspell-compatible |
| `dictionary-es` | ^4.0.0 | Diccionario español para nspell (~860,000 entradas) |
| `fastest-levenshtein` | ^1.0.16 | Distancia de edición para ranking de sugerencias |
| `clsx` | ^2.1.1 | Constructor condicional de clases CSS |
| `tailwind-merge` | ^3.6.0 | Resolución de conflictos de clases Tailwind |
| `framer-motion` | ^12.40.0 | Biblioteca de animaciones React |
| `lucide-react` | ^1.18.0 | Iconos React |
| `zod` | ^4.4.3 | Validación de schemas para reglas y explicaciones |

### Dependencias de desarrollo

| Paquete | Versión | Propósito |
|---------|---------|-----------|
| `typescript` | ^5 | Compilador TypeScript |
| `tailwindcss` | ^4 | Framework CSS utility-first |
| `@tailwindcss/postcss` | ^4 | Plugin PostCSS para Tailwind v4 |
| `eslint` | ^9 | Linter de código |
| `eslint-config-next` | 16.2.9 | Configuración ESLint para Next.js |
| `@types/node` | ^20 | Definiciones de tipos Node.js |
| `@types/react` | ^19 | Definiciones de tipos React |
| `@types/react-dom` | ^19 | Definiciones de tipos React DOM |
| `vitest` | ^4.1.10 | Framework de pruebas unitarias |

---

## 12. PWA y funcionamiento sin conexión

NEXUS_WRITE incluye soporte completo de Progressive Web App (PWA).

### Service Worker (`public/sw.js`)

Implementa 3 estrategias de caché:

| Caché | Estrategia | Contenido |
|-------|-----------|-----------|
| `nexus-estatico-v1` | Cache-first | Assets estáticos: página raíz, iconos SVG, manifest |
| `nexus-api-v2` | Network-first | Respuestas de la API de análisis v2 |
| `nexus-offline-v1` | Navigation fallback | Página HTML offline embebida |

### Manifiesto PWA (`public/manifest.json`)

| Campo | Valor |
|-------|-------|
| Nombre completo | NEXUS_WRITE |
| Nombre corto | NEXUS |
| Descripción | Asistente de escritura soberano — análisis lingüístico local sin envío de datos |
| Modo de display | standalone (sin barra de navegación del navegador) |
| Idioma | español |
| Categorías | educación, productividad |
| Color de tema | #16a34a (verde) |
| Orientación | any |
| Iconos | 192x192 y 512x512 (SVG, propósito any y maskable) |

### Funcionamiento offline

El service worker permite que la aplicación funcione sin conexión a internet después de la carga inicial. Los assets estáticos se cachean automáticamente y las respuestas de la API se almacenan en caché para uso offline. Si la API no está disponible sin red, se muestra una página offline con un botón de reintento.

---

## 13. Flujo del sistema

### Flujo completo de análisis

```
1. Entrada
   Usuario escribe texto o carga texto de prueba
        │
        ▼
2. Envío
   POST /api/v2/analizar { texto, modo }
        │
        ▼
3. Carga de recursos
   cargarRecursos()
   → Importa reglas y explicaciones desde manifest
   → Valida con Zod
   → Construye índices por categoría y prioridad
        │
        ▼
4. Tokenización
   tokenizarTexto()
   → Segmenta en oraciones (Oracion[])
   → Tokeniza cada oración (Token[])
        │
        ▼
5. Evaluación de reglas
   evaluarReglas()
   ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
   │  Evaluador        │  │  Evaluador        │  │  Evaluador        │
   │  regex            │  │  lista            │  │  diccionario      │
   │  (patrones JSON)  │  │  (términos JSON)  │  │  (nspell)         │
   └──────────────────┘  └──────────────────┘  └──────────────────┘
   ┌──────────────────────────────────────────────────────────────┐
   │  Evaluadores procedimentales                                 │
   │  paridad-signos · oraciones-largas · casing                  │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
6. Priorización
   priorizarDiagnosticos()
   → Elimina duplicados
   → Resuelve conflictos por posición
   → Ordena por severidad
        │
        ▼
7. Vinculación de explicaciones
   vincularExplicaciones()
   → Enlaza cada diagnóstico con su explicación JSON
        │
        ▼
8. Formateo
   formatearComoSugerencia()
   → Convierte diagnósticos al formato Sugerencia (UI)
        │
        ▼
9. Texto corregido
   construirTextoCorregido()
   → Aplica correcciones de atrás hacia adelante
        │
        ▼
10. Respuesta
    { sugerencias[], textoAnalizado, textoCorregido, meta }
        │
        ▼
11. Presentación
    Interfaz actualiza resaltados + panel de autonomía cognitiva
```

### Flujo de interacción del usuario

```
┌──────────────────────────────────────────────────────────┐
│                        INICIO                            │
└───────────────────────────┬──────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│                   ENTRADA DE TEXTO                       │
│  • Escribir directamente en el editor                    │
│  • Cargar texto de prueba                                │
└───────────────────────────┬──────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│                   SELECCIÓN DE MODO                      │
│  ┌────────────────────┐  ┌────────────────────┐         │
│  │     CONSCIENTE     │  │       FLUIDO       │         │
│  │   (paso a paso)    │  │  (auto-corrección) │         │
│  └─────────┬──────────┘  └─────────┬──────────┘         │
└────────────┼────────────────────────┼───────────────────┘
             │                        │
             ▼                        ▼
┌──────────────────────────────────────────────────────────┐
│                   ANÁLISIS DEL TEXTO                     │
│  Motor v2: carga → tokenización → evaluación →           │
│  priorización → explicaciones → formateo                  │
└───────────────────────────┬──────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│               PRESENTACIÓN DE SUGERENCIAS                │
│  • Texto resaltado por tipo de error                     │
│  • Panel de Autonomía Cognitiva                          │
│  • Cada sugerencia con justificación pedagógica          │
└───────────────────────────┬──────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│                   DECISIÓN DEL USUARIO                   │
│  ┌────────────────────┐  ┌────────────────────┐         │
│  │     INTEGRAR       │  │     PRESERVAR      │         │
│  │  (aplicar cambio)  │  │ (mantener original)│         │
│  └────────────────────┘  └────────────────────┘         │
└───────────────────────────┬──────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│                         FIN                              │
└──────────────────────────────────────────────────────────┘
```

---

## 14. Comparación con Grammarly

| Característica | Grammarly | NEXUS_WRITE |
|---------------|-----------|-------------|
| **Procesamiento** | Servidores en EE.UU. | 100% local en el dispositivo |
| **Privacidad** | Texto transmitido y almacenado externamente | Ningún dato sale del dispositivo |
| **Extracción de datos** | Licencia global sobre contenido del usuario | Sin extracción, sin rastreo |
| **Score numérico** | Grammarly Score (genera dependencia) | No existe (sin ansiedad) |
| **Estándar lingüístico** | Inglés académico estadounidense | Español neutro latinoamericano (respeto a variantes) |
| **Sugerencias** | Imperativos sin explicación | Justificaciones pedagógicas detalladas |
| **Modismos regionales** | Penalizados como errores | Validados y respetados |
| **Modos de revisión** | Autocorrección por defecto | Consciente (paso a paso) / Fluido (auto) |
| **Motor de análisis** | Redes neuronales en la nube | Reglas JSON declarativas + diccionario Hunspell |
| **Código** | Propietario (cerrado) | Abierto (MIT) |
| **Costo** | Freemium (funciones limitadas en versión gratuita) | Gratuito (sin restricciones) |
| **Dependencia** | Diseñada para generar dependencia cognitiva | Diseñada para construir autonomía |

---

## 15. Cobertura lingüística

El sistema actualmente cubre las siguientes áreas del análisis lingüístico:

### Reglas declarativas (JSON)

| Categoría | Archivos | Contenido |
|-----------|----------|-----------|
| **Ortografía** | 13 | Acentuación diacrítica, contracciones obligatorias, verificación Hunspell, errores tipográficos (3 lotes: teclas adyacentes, abreviaturas, typos frecuentes), confusión B/V, H muda, confusión G/J, confusión S/Z/C, abreviaturas informales, nombres propios hispanos, dobles consonantes |
| **Gramática** | 6 | Acuerdo género/número, concordancia sujeto-verbo, concordancia artículo-sustantivo, uso de preposiciones, uso de conjunciones, ser vs. estar |
| **Sintaxis** | 2 | Acento contextual (variantes regionales), oraciones compuestas |
| **Puntuación** | 4 | Mayúsculas post-puntuación, puntuación duplicada, uso de comas, signos de interrogación y exclamación |
| **Estilo** | 4 | Muletillas, redundancias, voz pasiva con "por", sustantivos vagos |
| **Regionalismos** | 1 | Detección y respeto del voseo |

### Evaluadores procedimentales (código)

| Evaluador | Cobertura |
|-----------|-----------|
| Paridad de signos | 9 pares: `()`, `[]`, `{}`, `¿?`, `¡!`, comillas simples, comillas dobles, comillas invertidas, comillas angulares |
| Oraciones largas | Umbral de 30 palabras por oración |
| Casing | Corrección automática de mayúsculas/minúsculas en posiciones incorrectas |

### Base léxica

- Diccionario Hunspell español: ~860,000 entradas (nspell + dictionary-es)
- Distancia de Levenshtein para ranking de alternativas de corrección
- Filtro de exclusiones: puntuación, números, acrónimos, nombres propios detectados por capitalización

---

## 16. Pruebas

### Suite de pruebas

El proyecto cuenta con 67 pruebas en 7 archivos, ejecutadas con Vitest:

| Archivo | Enfoque |
|---------|---------|
| `cargador.test.ts` | Carga, validación Zod, construcción de índices |
| `evaluador.test.ts` | Evaluación de reglas regex, lista, diccionario y procedimentales |
| `priorizador.test.ts` | Deduplicación, resolución de conflictos, ordenamiento por prioridad |
| `tokenizador.test.ts` | Segmentación en oraciones y tokens |
| `pipeline.test.ts` | Flujo completo de análisis end-to-end |
| `aceptacion.test.ts` | Pruebas de aceptación con textos reales |
| `tier2.test.ts` | Pruebas de segundo nivel (regresión y edge cases) |

### Ejecución de pruebas

```bash
# Ejecutar todas las pruebas
npx vitest run

# Ejecutar en modo observación
npx vitest

# Ejecutar con cobertura de código
npx vitest run --coverage
```

### Configuración de Vitest

- **Entorno**: Node.js
- **Timeout**: 15,000 ms
- **Alias de path**: `@` → raíz del proyecto
- **Cobertura**: provider v8, incluye `app/motor/**/*.ts` y `app/core/**/*.ts`
- **Patrón de archivos**: `tests/**/*.test.ts`

---

## 17. Equipo

**Grupo Orange** — Nodo de Innovación, Trayecto 3, UNETI

| Miembro | Cédula | Rol |
|---------|--------|-----|
| Franklin Hernández | C.I. 19.851.568 | Análisis crítico de Grammarly |
| Mariam Ortiz | C.I. 24.222.952 | Análisis de ecosistemas de distribución |
| Kilmer Hernández | C.I. V-24.757.316 | Análisis de redes laborales |
| Andrés Luna | C.I. 28.152.526 | Desarrollo del prototipo funcional |

**Asignatura**: Formación Sociocrítica III: Creatividad e Innovación
**Universidad**: Universidad Nacional Experimental de las Telecomunicaciones e Informática (UNETI)

---

## 18. Licencia

MIT License — Copyright (c) 2026 Grupo Orange — UNETI

```
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
