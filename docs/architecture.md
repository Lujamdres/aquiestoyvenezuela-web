# Arquitectura técnica — Aquí Estoy Venezuela (React)

> Arquitectura del **frontend React + Vite + TypeScript** (rama `develop`).
> La versión anterior (vanilla JS) está descrita en el historial de Git y en los demás documentos de `docs/`, marcados como "versión anterior".
> Entrada general en [../README.md](../README.md).

---

## Tabla de contenido

- [Vista general](#vista-general)
- [Diagrama de capas](#diagrama-de-capas)
- [Estructura de carpetas (feature-first)](#estructura-de-carpetas-feature-first)
- [Capa de datos](#capa-de-datos)
- [Mapeo dominio ↔ base de datos](#mapeo-dominio--base-de-datos)
- [Gestión de estado](#gestión-de-estado)
- [Modos de operación](#modos-de-operación)
- [Flujo de una búsqueda](#flujo-de-una-búsqueda)
- [Flujo de escritura y administración](#flujo-de-escritura-y-administración)
- [Consultas livianas y rendimiento](#consultas-livianas-y-rendimiento)
- [Autenticación y autorización](#autenticación-y-autorización)
- [Modelo de datos](#modelo-de-datos)
- [i18n, tema y notificaciones](#i18n-tema-y-notificaciones)
- [Pruebas](#pruebas)
- [Build y despliegue](#build-y-despliegue)
- [Convenciones](#convenciones)
- [Cómo modificar el sistema de forma segura](#cómo-modificar-el-sistema-de-forma-segura)

---

## Vista general

SPA construida con **React 19 + Vite + TypeScript**. El frontend habla **directamente con Supabase** vía `@supabase/supabase-js`; no hay Edge Function intermedia en el camino del React app. Cuando no hay credenciales de Supabase, la app corre en **modo sandbox** sobre `localStorage`, replicando toda la funcionalidad sin backend.

Principios de diseño:

- **Feature-first**: cada dominio (`people`, `search`, `report`, `status`, `admin`, `stats`, `theme`, `layout`) es dueño de sus tipos, API, hooks, store y componentes.
- **Frontera de datos explícita**: una capa de *mappers* traduce las columnas en español de la BD al modelo de dominio en inglés.
- **Estado separado por naturaleza**: servidor (TanStack Query), UI (Zustand), formularios (React Hook Form + Zod).
- **Consultas livianas** para tolerar una tabla grande sin índices óptimos (evita timeouts 504).

---

## Diagrama de capas

```mermaid
flowchart TD
    subgraph APP["app/ — composición"]
        MAIN["main.tsx"] --> APPC["App.tsx<br/>(providers + router)"]
        APPC --> ROUTER["router.tsx"]
        APPC --> MODALS["ModalsRoot + modalStore"]
    end

    ROUTER --> PAGES["pages/<br/>HomePage · AdminPage"]

    subgraph FEATURES["features/ — dominios"]
        PEOPLE["people<br/>types · api · hooks · components"]
        SEARCH["search<br/>store · components"]
        REPORT["report"]
        STATUS["status"]
        ADMIN["admin"]
        STATS["stats"]
        THEME["theme"]
        LAYOUT["layout"]
    end

    PAGES --> FEATURES

    subgraph SHARED["shared/ — transversal"]
        LIB["lib: supabase · queryClient · http · i18n · env"]
        UI["ui: Modal · Icons"]
        UTILS["utils: idNumber · date · status"]
        HOOKS["hooks: useDebounce"]
    end

    FEATURES --> SHARED

    PEOPLE -->|supabase-js| SUPA[("Supabase<br/>PostgreSQL + Auth")]
    PEOPLE -.->|sin credenciales| LS[("localStorage<br/>sandbox")]

    style LS stroke-dasharray: 5 5
```

---

## Estructura de carpetas (feature-first)

```
src/
├─ app/            App.tsx · router.tsx · ModalsRoot.tsx · modalStore.ts
├─ pages/          HomePage.tsx · AdminPage.tsx
├─ styles/         index.css (Tailwind v4 + tokens, en rem)
├─ shared/
│  ├─ lib/         env · supabase · queryClient · http (axios) · i18n
│  ├─ ui/          Modal · Icons
│  ├─ hooks/       useDebounce
│  ├─ utils/       idNumber · date · status
│  └─ i18n/locales es.json
└─ features/
   ├─ people/      types/person.ts · api/(people.api · people.sandbox · mappers · errors) · hooks/ · components/
   ├─ search/      store/searchStore.ts · components/(SearchBar · FiltersBar · ToggleList)
   ├─ report/      schema/ · lib/reportForm.ts · components/(ReportModal · ReportFields)
   ├─ status/      schema/ · components/StatusModal.tsx
   ├─ admin/       api/auth.api.ts · hooks/ · store/authStore.ts · schema/ · components/(AdminPanel · PeopleTable · AdminDashboard · CsvImport · LoginModal)
   ├─ stats/       components/StatsCards.tsx
   ├─ theme/       store/themeStore.ts · components/ThemeToggle.tsx
   └─ layout/      components/(Layout · Header · Footer · SandboxBanner)
```

Regla de dependencias: `app` → `pages` → `features` → `shared`. Un feature puede depender de `people` (dominio central) y de `shared`, pero `shared` no depende de features.

---

## Capa de datos

Todo el acceso a datos de personas pasa por `features/people/api/`:

| Archivo | Responsabilidad |
|---------|-----------------|
| `people.api.ts` | **Despachador público** (`fetchPeople`, `fetchStatusStats`, `createPerson`, `updatePersonStatus`, `deletePerson`, `importPeople`). Elige Supabase o sandbox según `isSupabaseConfigured`. Implementa el lado Supabase con `supabase-js`. |
| `people.sandbox.ts` | Implementación en `localStorage` (CRUD + filtrado/orden) con objetos de dominio. Datos semilla. |
| `mappers.ts` | Traducción fila BD (`PersonRow`, español) ↔ dominio (`Person`, inglés) y lista de columnas explícitas. |
| `errors.ts` | `DuplicateIdNumberError`. |

El resto de la app (hooks, componentes) **solo conoce el despachador y el modelo de dominio** — nunca llama a Supabase directamente.

---

## Mapeo dominio ↔ base de datos

Las columnas de la BD están en español y no se pueden renombrar en producción. El mapper las aísla:

| Dominio (`Person`, inglés) | Columna BD (español) |
|---|---|
| `id` | `id` |
| `name` | `nombre` |
| `idNumber` | `cedula` |
| `age` | `edad` |
| `status` | `estado` |
| `lastLocation` | `ultima_ubicacion` |
| `contactPhone` | `telefono_contacto` |
| `notes` | `observaciones` |
| `foundLocation` | `ubicacion_encontrado` |
| `foundBy` | `encontrado_por` |
| `foundByIdNumber` | `encontrado_por_cedula` |
| `isMinor` | `es_menor` |
| `photoUrl` | `foto_url` |
| `reportedAt` | `fecha_registro` |
| `updatedAt` | `fecha_actualizacion` |

`rowToPerson` se aplica al leer; `newPersonToRow` / `statusUpdateToRow` / `importRowToRow` al escribir. Los filtros de búsqueda referencian los nombres de columna en español dentro de `people.api.ts` (frontera).

---

## Gestión de estado

| Tipo | Herramienta | Dónde |
|------|-------------|-------|
| Estado de servidor (datos remotos, cache, paginación) | **TanStack Query** | `features/people/hooks/` (`usePeople` con `useInfiniteQuery`, `useStatusStats`, `usePersonMutations`) y `features/admin/hooks/useAdminPeople` |
| Estado de UI | **Zustand** | `search/store/searchStore` (query + filtros), `theme/store/themeStore`, `admin/store/authStore`, `app/modalStore` |
| Estado de formularios | **React Hook Form + Zod** | `report/`, `status/`, `admin/` (schemas en `schema/`) |

Las mutaciones invalidan las queries `['people']` y `['statusStats']` para refrescar listado y estadísticas.

---

## Modos de operación

```mermaid
flowchart LR
    CALL["fetchPeople / fetchStatusStats / mutaciones"] --> CHECK{isSupabaseConfigured?}
    CHECK -->|sí| SUPA["*Supabase: supabase-js"]
    CHECK -->|no| SBX["*Sandbox: localStorage"]
```

| Modo | Backend | Almacenamiento | Autenticación | Activación |
|------|---------|---------------|--------------|-----------|
| Supabase directo | Supabase | PostgreSQL | Supabase Auth + RLS | Hay credenciales válidas en `.env` |
| Sandbox | Ninguno | localStorage (`people_demo`) | Demo (`admin@example.com` / `change-me`) | Sin credenciales |

Ambos modos comparten el mismo modelo de dominio y la misma lógica de filtros (replicada en el sandbox), de modo que la UI no cambia entre uno y otro.

---

## Flujo de una búsqueda

```mermaid
sequenceDiagram
    participant U as Usuario
    participant SB as SearchBar
    participant Z as searchStore (Zustand)
    participant Q as usePeople (Query)
    participant API as people.api
    participant DB as Supabase / localStorage

    U->>SB: texto + Enter
    SB->>Z: setQuery(text)
    Z-->>Q: cambia queryKey ['people', filters]
    Q->>API: fetchPeople(filters, offset, limit)
    API->>DB: select(COLUMNAS) + ilike/eq + order by id + range
    DB-->>API: PersonRow[]
    API->>API: rowToPerson (mapper)
    API-->>Q: Person[]
    Q-->>U: tarjetas / "no encontrado" (formulario inline)
```

"Cargar más" usa `useInfiniteQuery`: `getNextPageParam` devuelve el siguiente offset mientras la página tenga `PAGE_SIZE` elementos.

---

## Flujo de escritura y administración

```mermaid
sequenceDiagram
    participant F as Formulario (RHF + Zod)
    participant M as usePersonMutations
    participant API as people.api
    participant MAP as mappers
    participant DB as Supabase

    F->>M: NewPerson / StatusUpdate / ImportRow[]
    M->>API: createPerson / updatePersonStatus / importPeople
    API->>MAP: *ToRow (dominio→columnas BD)
    API->>DB: insert / update / delete / upsert(onConflict cedula)
    DB-->>API: ok / error
    API-->>M: void / DuplicateIdNumberError
    M->>M: invalida ['people'] y ['statusStats']
```

> El importador CSV fuerza `estado: 'Desaparecido'` y usa upsert por cédula — una reimportación puede revertir estados. Ver [../README.md](../README.md#calidad-y-confiabilidad-de-la-información).

---

## Consultas livianas y rendimiento

La tabla `personas` es grande (~7.5k filas) y carece de algunos índices óptimos. Un `select=*` con `count: exact` y orden compuesto provoca **timeouts (504)** en el gateway. Mitigaciones aplicadas en `people.api.ts`:

- **Columnas explícitas** (`PERSON_COLUMNS`) en lugar de `select=*`.
- **Conteo estimado** (planner) + una **muestra** de `estado` para las estadísticas, en vez de `count: exact`.
- **Orden por `id`** (PK indexada) en el modo "recientes", evitando el orden compuesto sin índice.

Solución de raíz (lado servidor, fuera de este frontend): aplicar los índices de [`../schema.sql`](../schema.sql) (`idx_personas_estado_fecha`, GIN trigram, etc.) en el proyecto Supabase.

---

## Autenticación y autorización

- **Auth**: Supabase Auth (email + contraseña). `features/admin/api/auth.api.ts` encapsula `login`/`logout`/`getInitialAdmin`/`onAuthChange`. El estado se refleja en `authStore`.
- **Autorización**: depende de **RLS** de PostgreSQL. Hoy: SELECT/INSERT público; UPDATE/DELETE para cualquier `authenticated` (sin verificación de rol). Riesgo P0 documentado (SEC-02 en el README).
- **Sandbox**: login demo contra credenciales fijas + `sessionStorage`.

---

## Modelo de datos

Tabla única `personas` (ver [`../schema.sql`](../schema.sql)). El frontend trata `status` como **texto libre**: la BD real contiene estados como `Hospitalizado`, `Encontrado`, `Desaparecido`, etc. Por eso badges, chips de filtro y tarjetas de estadística se generan **dinámicamente** a partir de los estados presentes (`statusBadgeClass`/`statusColor` en `shared/utils/status.ts`). La cédula puede venir vacía y se muestra condicionalmente.

---

## i18n, tema y notificaciones

- **i18n**: `react-i18next` con locale `es` (`shared/i18n/locales/es.json`). Identificadores en inglés, textos de UI en español.
- **Tema**: `themeStore` alterna la clase `.dark-mode` en `<body>`; Tailwind v4 con variante `dark` por clase. Persiste en `localStorage`.
- **Notificaciones**: `react-toastify` (`ToastContainer` en `App.tsx`).

---

## Pruebas

`Vitest` + Testing Library (jsdom). Pruebas semilla: utilidades de cédula (`shared/utils/idNumber.test.ts`), lógica del sandbox (`features/people/api/people.sandbox.test.ts`) y render de un componente (`EmptyState.test.tsx`). Comando: `npm test`.

---

## Build y despliegue

- **Build**: `npm run build` (typecheck + Vite) genera `dist/` estático.
- **Variables**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_WHATSAPP_PHONE` (en el entorno de build).
- **Hosting**: cualquier estático/CDN (Vercel, Netlify, Cloudflare Pages, Nginx…). Estrategia concreta pendiente de definir.

---

## Convenciones

- Identificadores de código **en inglés**; textos de UI **en español** (i18n).
- CSS en **`rem`** (no `px`).
- Arquitectura **feature-first**; acceso a datos solo por el despachador `people.api`.

---

## Cómo modificar el sistema de forma segura

- **Cambios de UI de un dominio**: trabajá dentro de `features/<dominio>/components` y su `store`/`hooks`. No accedas a Supabase desde un componente.
- **Cambios de datos**: tocá `features/people/api/` (despachador + sandbox + mappers) y, si cambian columnas, actualizá `PersonRow`/`Person` y el mapper juntos.
- **Nuevos campos**: añadilos a `Person` y `PersonRow`, al mapper, y a `PERSON_COLUMNS` (recordá que `select=*` está prohibido por rendimiento).
- **Nuevo estado**: no requiere código especial — la UI es dinámica por estado. Para colores específicos, agregá el estado a `shared/utils/status.ts`.
- **Cambios de esquema en la BD**: coordiná con [`../schema.sql`](../schema.sql) y RLS; el frontend asume lectura pública y escritura autenticada.
