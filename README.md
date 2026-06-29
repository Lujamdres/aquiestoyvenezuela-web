# Aquí Estoy Venezuela

> Entrada general, comprensión rápida y navegación del proyecto.

> 🔄 **Migración a React (rama `develop`)**: el frontend fue reescrito a **React + Vite + TypeScript**. Las secciones técnicas de este README (arquitectura, stack, ejecución, despliegue) describen el **nuevo** app. La carpeta [`docs/`](./docs/) documenta la **versión anterior** (HTML/CSS/JS vanilla) y se irá actualizando progresivamente.

## Audiencia

Todos: ciudadanía, voluntariado, coordinación, producto, desarrollo, datos, seguridad, QA, DevOps y gestión de proyectos.

## Qué responde este documento

Qué es el proyecto, qué hace hoy, qué está verificado, qué riesgos existen y qué documento leer después.

## Estado y fecha de revisión

- Fecha: 2026-06-29.
- Rama: `develop` (frontend React + Vite + TS).
- Estado: el código del nuevo frontend fue verificado y probado contra el Supabase de producción (lectura). La documentación de `docs/` corresponde a la versión vanilla anterior.

**Directorio web de emergencia para la búsqueda y localización de personas en Venezuela.**

> ⚠️ **Advertencia de privacidad**: Actualmente **toda la información de la tabla de personas es de lectura pública**, incluyendo teléfonos y datos sensibles. Ver [Seguridad y privacidad](#seguridad-y-privacidad).

---

## Resumen ejecutivo

| Pregunta | Respuesta breve |
|---|---|
| **¿Qué hace?** | Permite buscar personas reportadas, registrar desaparecidos, y que administradores actualicen estados e importen listados. |
| **¿Quién lo usa?** | Ciudadanos (búsqueda y reporte sin registro) y administradores autorizados (gestión con login). |
| **¿De dónde vienen los datos?** | Formulario público en la web, importación CSV por administradores, y datos demo para pruebas. |
| **¿Dónde se guardan?** | Base de datos PostgreSQL en Supabase. También almacenamiento local del navegador en modo demo. |
| **¿Qué puede ver el público?** | Actualmente TODO: nombres, cédulas, edades, ubicaciones, teléfonos, observaciones y estados. |
| **¿Qué puede hacer un administrador?** | Iniciar sesión, actualizar estado, eliminar reportes e importar archivos CSV. |
| **¿Con qué está construido?** | React 19 + Vite + TypeScript; Supabase (`supabase-js`) como backend; modo sandbox con localStorage. |
| **¿Principal riesgo actual?** | Exposición pública de datos personales sensibles (P0): la política RLS permite SELECT público sobre todas las columnas. |

---

## Navegación rápida

- [Entender el proyecto en cinco minutos](#entender-el-proyecto-en-cinco-minutos)
- [Capacidades actuales](#capacidades-actuales)
- [Cómo funciona para una persona no técnica](#cómo-funciona-para-una-persona-no-técnica)
- [Origen, recorrido y destino de los datos](#origen-recorrido-y-destino-de-los-datos)
- [Calidad y confiabilidad de la información](#calidad-y-confiabilidad-de-la-información)
- [Seguridad y privacidad](#seguridad-y-privacidad)
- [Arquitectura técnica del proyecto](#arquitectura-técnica-del-proyecto)
  - [Vista general](#vista-general)
  - [Diagrama de arquitectura](#diagrama-de-arquitectura)
  - [Componentes y responsabilidades](#componentes-y-responsabilidades)
  - [Estructura de código (feature-first)](#estructura-de-código-feature-first)
  - [Modos de operación](#modos-de-operación)
  - [Flujo técnico de una búsqueda](#flujo-técnico-de-una-búsqueda)
  - [Flujo técnico de escritura y administración](#flujo-técnico-de-escritura-y-administración)
  - [Autenticación y autorización](#autenticación-y-autorización)
  - [Arquitectura de datos](#arquitectura-de-datos)
  - [Consultas livianas (rendimiento)](#consultas-livianas-rendimiento)
  - [Stack técnico](#stack-técnico)
  - [Convenciones](#convenciones)
- [Ejecución local](#ejecución-local)
- [Despliegue](#despliegue)
- [Pull requests y trabajo pendiente](#pull-requests-y-trabajo-pendiente)
- [Arquitectura objetivo](#arquitectura-objetivo)
- [Documentación especializada](#documentación-especializada)
- [Contribuir](#contribuir)

---

## Entender el proyecto en cinco minutos

### ¿Qué problema resuelve?

En emergencias, la información de personas desaparecidas queda dispersa en chats de WhatsApp, redes sociales, llamadas y hojas de cálculo. Esta fragmentación dificulta encontrar datos rápidamente y provoca duplicación.

El proyecto centraliza esa información en un solo lugar accesible desde cualquier navegador.

### Flujo completo en términos simples

```
Persona reporta    →  Formulario web o archivo CSV
                         ↓
                    Validación (nombre y cédula obligatorios)
                         ↓
                    Verificación de duplicado por cédula
                         ↓
                    Base de datos (PostgreSQL en Supabase)
                         ↓
                    Búsqueda pública (cualquier visitante)
                         ↓
                    Administrador actualiza estado o importa más datos
```

### Qué está verificado y qué no

| Categoría | Estado | Etiqueta |
|-----------|:------:|----------|
| Frontend React (componentes, hooks, stores) | Typecheck, tests (Vitest) y lint en verde | **Verificado en código** |
| Carga de datos reales | Probado contra el Supabase de producción (lectura): stats, listado, búsqueda | **Probado contra producción** |
| Modo sandbox/demo | Funcional sin backend (localStorage) | **Probado localmente** |
| Esquema de base de datos (`schema.sql`) | Definido en el repositorio | **Configurado** |
| Supabase Auth (login admin) | Configurado en código | **Configurado, no verificado** |
| Despliegue del nuevo frontend | Build con Vite, hosting estático aún por definir | **Pendiente** |

---

## Capacidades actuales

### Funciones públicas

| Capacidad | Estado | Verificación |
|-----------|:------:|:------------:|
| Buscar personas por nombre o cédula | **Funcional** | Probado contra producción |
| Filtros por estado, edad, ubicación | **Funcional** | Verificado en código |
| Ver estadísticas por estado | **Funcional** | Probado contra producción |
| Ver detalle de cada persona | **Funcional** | Verificado en código |
| Compartir en redes sociales y WhatsApp (enlace) | **Funcional** | Verificado en código |
| Registrar públicamente un desaparecido | **Funcional** | Verificado en código |
| Detección de duplicados por cédula | **Parcial** | Usa ILIKE con substring — falsos positivos posibles |
| Paginación ("Cargar más") | **Funcional** | Probado contra producción |

### Funciones administrativas

| Capacidad | Estado | Verificación |
|-----------|:------:|:------------:|
| Inicio de sesión (Supabase Auth) | **Configurado** | Código existe, no verificado con usuario real |
| Actualizar estado de una persona | **Funcional** | Verificado en código |
| Eliminar reportes | **Funcional** | Sin soft delete — eliminación permanente |
| Importar registros por CSV | **Funcional** | Probado en sandbox |
| Panel de administración (tabla + dashboard) | **Funcional** | TanStack Table + ApexCharts |

### Modo demostración

| Capacidad | Estado |
|-----------|:------:|
| Sandbox completo con localStorage | **Funcional** |
| Datos de demostración | **Funcional** (5 personas ficticias) |
| Admin de prueba | **Funcional** (`admin@example.com` / `change-me`) |

---

## Cómo funciona para una persona no técnica

> Para una explicación detallada con escenarios paso a paso, ver [docs/HOW_THE_PROJECT_WORKS.md](./docs/HOW_THE_PROJECT_WORKS.md) (describe la versión anterior; los conceptos de uso siguen siendo válidos).

### Buscar a una persona

1. Abrís la página y ves los números: total de reportados y conteo por estado.
2. Escribís un nombre o cédula en el buscador y presionás Enter.
3. Aparecen tarjetas con la información de cada persona que coincide.
4. Si no hay resultados, la página ofrece un formulario para reportar a la persona como desaparecida.

### Reportar a una persona desaparecida

1. Completás el formulario con nombre y cédula (obligatorios) y datos adicionales (edad, teléfono, ubicación, observaciones).
2. El sistema verifica que no exista otra persona con esa misma cédula.
3. Si no existe, guarda el reporte con estado "Desaparecido".

### Qué hace un administrador

1. Entra a `/admin`, inicia sesión con su correo y contraseña.
2. Puede cambiar el estado de una persona.
3. Puede eliminar reportes (la eliminación es permanente).
4. Puede cargar un archivo CSV con muchos registros para importarlos de una vez, y ver un dashboard con la distribución por estado y edad.

### ⚠️ Lo que el sistema NO hace

- **No modera reportes**: cualquier persona puede publicar un reporte sin revisión previa.
- **No verifica identidad**: no hay CAPTCHA ni verificación humana.
- **No guarda historial**: cuando un administrador modifica datos, la información anterior se pierde.
- **No protege datos sensibles**: teléfonos, observaciones médicas y datos de quien reportó son visibles públicamente.
- **WhatsApp NO está integrado**: el botón solo abre la aplicación con un mensaje pre-escrito. No recibe ni procesa mensajes.

---

## Origen, recorrido y destino de los datos

### ¿De dónde provienen los datos?

| Fuente | Canal | Estado |
|--------|-------|:------:|
| Formulario público en la web | Navegador → Supabase (`supabase-js`) | **Implementado** |
| Importación de archivo CSV | Panel admin → Supabase | **Implementado** |
| Datos de demostración | Código (sandbox) | **Implementado** |
| WhatsApp (solo enlace para compartir) | Deep link — no recibe datos | **Solo enlace** |

### ¿Cómo ingresan los datos?

**Formulario público**: el usuario completa un formulario (validado con React Hook Form + Zod), el frontend verifica que no exista un duplicado por cédula, y envía los datos a Supabase con `supabase-js`. Se guarda con estado inicial "Desaparecido".

**Importación CSV**: un administrador carga un archivo. PapaParse lo lee en el navegador. El sistema identifica columnas por palabras clave en los encabezados (`nom`→nombre, `ced`→cédula, `edad`→edad, etc.). Los registros se guardan con upsert por cédula.

> ⚠️ **Riesgo de importación**: el importador **fuerza `estado: 'Desaparecido'`** y **sobrescribe** registros existentes (upsert por cédula). Si una persona ya estaba marcada como localizada, una reimportación la revierte. El mapeo de columnas por substrings es frágil.

**Modo demo**: si no hay credenciales de Supabase en `.env`, la app funciona completamente con datos ficticios en localStorage.

### ¿Dónde se almacenan los datos?

| Tipo de información | Dónde se guarda | ¿Verificado? |
|--------------------|-----------------|:------------:|
| Nombres, cédulas, edades, ubicaciones, estados | PostgreSQL (Supabase) | Probado (lectura) contra producción |
| Fotografías | Supabase Storage (bucket `fotos-personas`) | Configurado, sin interfaz de carga |
| Datos de demostración | localStorage del navegador | Probado localmente |
| Sesión de administrador | Supabase Auth | Configurado, no verificado |
| Configuración (credenciales) | Archivo `.env` (ignorado por Git) | Local |

### ¿Qué información es pública?

Actualmente **toda la tabla `personas` es de lectura pública** (política RLS: `USING (true)`). Esto incluye:

- Nombre, cédula, edad y ubicación (apropiadamente públicos para búsqueda)
- **Teléfono de contacto** (debería ser privado)
- **Nombre y cédula de quien reportó la localización** (debería ser privado)
- **Observaciones** que pueden contener datos médicos o personales (deberían ser privadas)
- **Indicador de menor de edad** (requiere protección especial)

---

## Calidad y confiabilidad de la información

Centralizar información no garantiza que cada dato sea correcto. La base de datos real presenta varios problemas de calidad que el frontend tolera pero no corrige.

### Problemas identificados

| Problema | Impacto | Origen |
|----------|:-------:|--------|
| **Cédulas vacías en pantalla** | Usuario no puede verificar identidad | Columna CSV no mapeada o celda vacía |
| **Números de documento dentro del nombre** | Confusión sobre identidad | CSV fuente con campos concatenados |
| **Estados heterogéneos** (`Hospitalizado`, `Encontrado`, `Desaparecido`…) | La UI debe manejar estados dinámicos | Datos reales de emergencia, no solo dos estados |
| **Prefijos numéricos en ubicaciones** (ej: `22_LA GUAIRA`) | Búsqueda por ubicación devuelve ruido | Datos CSV sin limpiar |
| **Cédulas duplicadas por formato** (`V-12345678` vs `V-12.345.678`) | Misma persona con dos registros | El formulario normaliza la cédula; el CSV no |
| **Upsert destructivo en CSV** | Personas localizadas revierten a "Desaparecido" | El importador fuerza `estado:'Desaparecido'` |

### Lo que falta

- [ ] Normalización de cédulas en todas las vías de ingreso
- [ ] Validación de contenido en campos
- [ ] Trazabilidad de origen (¿de dónde vino cada registro?)
- [ ] Reporte de filas rechazadas en importación CSV
- [ ] Prevención de sobrescritura de estados verificados
- [ ] Índices en la tabla para evitar timeouts en conteos/orden (ver [Consultas livianas](#consultas-livianas-rendimiento))

---

## Seguridad y privacidad

### Riesgos identificados (ordenados por severidad)

| ID | Hallazgo | Severidad | Descripción |
|----|----------|:---------:|-------------|
| **SEC-01** | Exposición pública de datos sensibles | **P0** | RLS permite SELECT público (`USING (true)`) sobre todas las columnas. Teléfonos, observaciones y datos de quien reportó son visibles para cualquier persona. |
| **SEC-02** | RLS UPDATE/DELETE para cualquier authenticated | **P0** | Las políticas de actualización y eliminación permiten la operación a cualquier usuario autenticado, sin verificación de rol. |
| **SEC-03** | Sin auditoría de cambios | **P1** | No existe historial de quién modificó qué ni cuándo. Los datos anteriores se pierden al actualizar. |
| **SEC-04** | Sin moderación de reportes | **P1** | Cualquier persona puede insertar reportes sin revisión previa. |
| **SEC-05** | Sin rate limiting / CAPTCHA | **P2** | No hay límite de velocidad ni verificación humana en formularios públicos. |
| **SEC-06** | Bucket de fotos público | **P2** | El bucket `fotos-personas` permite subida pública sin restricción de tipo. |
| **SEC-07** | Sin soft delete | **P2** | La eliminación es física y permanente. |

### Sobre la clave de Supabase

| Clave | Dónde está | Clasificación |
|-------|-----------|:------------:|
| `VITE_SUPABASE_URL` | `.env` (template en `.env.example`) | **Pública** — es la URL del proyecto |
| `VITE_SUPABASE_ANON_KEY` (publishable) | `.env` (template en `.env.example`) | **Publicable** — diseñada para uso en cliente bajo RLS |
| `service_role` / `secret` | No debe estar en el repo ni en el frontend | **Secreta** — nunca debe llegar al navegador |

> **Correcto**: `.env` está en `.gitignore`. La publishable key es publicable por diseño de Supabase (el acceso real lo controla RLS). La service_role/secret es el verdadero secreto y nunca debe ir al cliente.

### Sobre el cifrado y backups

- **En tránsito**: HTTPS (provisto por el hosting estático y por Supabase).
- **En reposo**: Supabase ofrece cifrado administrado por el proveedor.
- **Backups**: Supabase ofrece Point-in-Time Recovery como servicio administrado. **No se pudo verificar** si está habilitado en el proyecto activo.

---

## Arquitectura técnica del proyecto

> Esta sección describe el **nuevo frontend React**. La documentación de `docs/` describe la versión vanilla anterior.

### Vista general

La aplicación es una **SPA construida con React 19 + Vite + TypeScript**, con proceso de build. El frontend habla **directamente con Supabase** a través del cliente `supabase-js` (no hay Edge Function intermedia en el camino del React app). Además dispone de un **modo sandbox** basado en `localStorage` que permite usar toda la app sin backend.

El estado de servidor se maneja con **TanStack Query** (cache, paginación, mutaciones); el estado de UI con **Zustand**; los formularios con **React Hook Form + Zod**. El build de Vite produce archivos estáticos que pueden servirse desde cualquier hosting estático o CDN.

### Diagrama de arquitectura

```mermaid
flowchart TD
    U[Usuario público] --> SPA
    A[Administrador] --> SPA

    subgraph NAVEGADOR["Navegador — React app"]
        SPA["React + Vite + TS<br/>(features/*)"]
        RQ["TanStack Query<br/>estado de servidor"]
        Z["Zustand<br/>estado de UI"]
        SBX["localStorage<br/>modo sandbox"]
        SPA --> RQ
        SPA --> Z
    end

    subgraph SUPABASE["Supabase — Backend managed"]
        DB[("PostgreSQL<br/>public.personas")]
        AUTH["Supabase Auth<br/>email + contraseña"]
        ST["Storage<br/>bucket fotos-personas"]
    end

    RQ -->|supabase-js| DB
    SPA -->|supabase-js| AUTH
    RQ -.->|sin credenciales| SBX

    style SBX stroke-dasharray: 5 5
    style ST stroke-dasharray: 5 5
```

**Conclusiones principales**:
- El navegador es el entorno principal: toda la UI, validación y render ocurre en React.
- Hay **dos caminos de datos**: Supabase directo (producción) y sandbox (sin backend). No hay Edge Function en el camino del React app.
- Una capa de **mapeo** (`features/people/api/mappers.ts`) traduce los nombres de columna en español de la BD al modelo de dominio en inglés.

### Componentes y responsabilidades

| Componente | Ubicación | Responsabilidad |
|-----------|-----------|-----------------|
| Punto de entrada | `src/main.tsx`, `src/app/` | Bootstrap, providers (Query, i18n, Toast), router, modales |
| Páginas | `src/pages/` | `HomePage` (público), `AdminPage` (panel) |
| Dominio personas | `src/features/people/` | Tipos, API (Supabase + sandbox + mappers), hooks, tarjetas, grid, detalle |
| Búsqueda | `src/features/search/` | Store de búsqueda/filtros, `SearchBar`, `FiltersBar`, `ToggleList` |
| Reporte | `src/features/report/` | Esquema Zod, formulario (modal + inline) |
| Estado | `src/features/status/` | Modal de actualización de estado |
| Admin | `src/features/admin/` | Auth, sesión, tabla (TanStack Table), dashboard (ApexCharts), CSV, login |
| Stats | `src/features/stats/` | Tarjetas de estadísticas por estado |
| Tema | `src/features/theme/` | Store + toggle claro/oscuro |
| Layout | `src/features/layout/` | Header, Footer, banner sandbox, layout |
| Transversal | `src/shared/` | `lib` (supabase, queryClient, http, i18n, env), `ui`, `hooks`, `utils` |

### Estructura de código (feature-first)

```
src/
├─ app/            App, router, providers, modalStore
├─ pages/          HomePage, AdminPage
├─ styles/         index.css (Tailwind v4 + tokens, en rem)
├─ shared/         lib · ui · hooks · utils · i18n/locales
└─ features/
   ├─ people/      types/ · api/ (people.api, sandbox, mappers) · hooks/ · components/
   ├─ search/      store/ · components/
   ├─ report/      schema/ · lib/ · components/
   ├─ status/      schema/ · components/
   ├─ admin/       api/ · hooks/ · store/ · schema/ · components/
   ├─ stats/       components/
   ├─ theme/       store/ · components/
   └─ layout/      components/
```

Cada *feature* es dueña de sus `types`, `api`, `hooks`, `store` y `components`. Lo transversal vive en `shared/`.

### Modos de operación

El sistema tiene **dos modos** que comparten la misma capa de datos (`features/people/api/`):

| Modo | Backend | Almacenamiento | Autenticación | Cuándo se activa |
|------|---------|---------------|--------------|------------------|
| Supabase directo | Supabase | PostgreSQL | Supabase Auth + RLS | Hay credenciales en `.env` |
| Sandbox | Ninguno | localStorage | Credenciales demo | No hay credenciales válidas |

El despachador en `people.api.ts` elige el camino según `isSupabaseConfigured`. La lógica de filtros/orden vive en ambos lados; el sandbox replica el comportamiento para desarrollo sin backend.

### Flujo técnico de una búsqueda

```mermaid
sequenceDiagram
    participant U as Usuario
    participant SB as SearchBar
    participant Q as usePeople (TanStack Query)
    participant API as people.api.ts
    participant DB as Supabase / localStorage

    U->>SB: Escribe búsqueda + Enter
    SB->>Q: setQuery (Zustand) → cambia queryKey
    Q->>API: fetchPeople(filtros, offset, limit)
    API->>DB: select columnas explícitas + filtros (order by id)
    DB-->>API: filas (PersonRow)
    API->>API: rowToPerson (mapper es→en)
    API-->>Q: Person[]
    Q-->>U: Render de tarjetas / "no encontrado"
```

### Flujo técnico de escritura y administración

Los formularios (React Hook Form + Zod) construyen el payload de dominio (`NewPerson` / `StatusUpdate`), el mapper lo convierte a columnas de BD, y `supabase-js` ejecuta el insert/update/delete/upsert. Las mutaciones de TanStack Query invalidan las queries `['people']` y `['statusStats']` para refrescar la UI.

### Autenticación y autorización

| Concepto | Estado actual |
|----------|:------------:|
| **Autenticación** | Supabase Auth (email + contraseña) |
| **Autorización** | RLS de PostgreSQL: SELECT/INSERT público; UPDATE/DELETE para cualquier authenticated (sin rol) |
| **Sesión** | Token JWT persistido por `supabase-js` |
| **Rol** | **No implementado** — cualquier authenticated es admin efectivo (ver SEC-02) |

En sandbox, el login admin usa credenciales demo (`admin@example.com` / `change-me`) y `sessionStorage`.

### Arquitectura de datos

Tabla única `personas`. El frontend trata `estado` como **texto libre** (la BD real contiene `Hospitalizado`, `Encontrado`, `Desaparecido`, etc.), por lo que badges, filtros y estadísticas son **dinámicos por estado**. Un mapper aísla los nombres de columna en español:

| Dominio (inglés) | Columna BD (español) |
|---|---|
| `name` | `nombre` |
| `idNumber` | `cedula` |
| `age` | `edad` |
| `status` | `estado` |
| `lastLocation` | `ultima_ubicacion` |
| `contactPhone` | `telefono_contacto` |
| `notes` | `observaciones` |
| `isMinor` | `es_menor` |
| `reportedAt` | `fecha_registro` |

### Consultas livianas (rendimiento)

La tabla real es grande (~7.5k filas) y **sin los índices apropiados** un `select=*` con conteo exacto y orden compuesto provoca **timeouts (504)**. Por eso el frontend:

- Selecciona **columnas explícitas** (nunca `select=*`).
- Usa **conteo estimado** + una muestra para las estadísticas (no `count: exact`).
- Ordena por `id` (PK indexada) en el modo "recientes".

Para resolverlo del lado servidor conviene aplicar los **índices** de `schema.sql` (`idx_personas_estado_fecha`, trigram, etc.) en el proyecto Supabase.

### Stack técnico

| Capa | Tecnología |
|------|-----------|
| Build / dev | Vite 8 + React 19 + TypeScript |
| Estilos | Tailwind CSS v4 (tokens en `@theme`, unidades en `rem`) |
| Estado servidor | TanStack Query |
| Estado UI | Zustand |
| Formularios | React Hook Form + Zod |
| Routing | React Router |
| Tabla admin | TanStack Table |
| Charts admin | ApexCharts (`react-apexcharts`) |
| Backend | Supabase (`@supabase/supabase-js`) |
| HTTP | Axios (instancia configurada) |
| Fechas | date-fns (locale `es`) |
| i18n | react-i18next (locale `es`) |
| Notificaciones | React Toastify |
| CSV | PapaParse |
| Tests | Vitest + Testing Library |
| Lint / formato | Oxlint + Prettier |

### Convenciones

- **Identificadores de código en inglés**; los textos de UI en español vía i18n.
- **CSS en `rem`** (no `px`) para mejor escalado.
- Arquitectura **feature-first** con capa de mapeo en la frontera de datos.

---

## Ejecución local

### Requisitos

Node.js 20+ y npm.

### Modo sandbox (sin backend)

```bash
npm install
npm run dev
```

Sin `.env`, la app arranca en modo demo con datos ficticios en localStorage (muestra un banner indicándolo). Admin demo: `admin@example.com` / `change-me`.

### Modo con Supabase (datos reales)

```bash
cp .env.example .env
# Editar .env con las credenciales del proyecto Supabase:
#   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
#   VITE_SUPABASE_ANON_KEY=<publishable / anon key>
#   VITE_WHATSAPP_PHONE=584242089153
npm run dev
```

El esquema de la base de datos está en [`schema.sql`](./schema.sql) (ejecutarlo en el SQL Editor de Supabase si se crea un proyecto nuevo).

### Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Typecheck + build de producción (genera `dist/`) |
| `npm run preview` | Sirve el build |
| `npm test` | Pruebas (Vitest) |
| `npm run lint` | Oxlint |
| `npm run format` | Prettier |

---

## Despliegue

El nuevo frontend es una SPA que se **construye con Vite** (`npm run build` → carpeta `dist/`) y se sirve como **archivos estáticos** desde cualquier hosting estático o CDN (Vercel, Netlify, Cloudflare Pages, Nginx, etc.). Requiere que las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` estén definidas en el entorno de build.

> El `Dockerfile`/`nginx.conf` de la versión anterior (sitio estático vanilla) no aplican al React app y fueron retirados de esta rama. La estrategia de despliegue del nuevo frontend está pendiente de definir.

### Lo que NO está configurado

- **Sin CI/CD**: no hay automatización de build/despliegue.
- **Sin monitoreo**: no hay health checks, logging estructurado ni alertas.
- **Sin backups documentados**: depende de la configuración de Supabase.

---

## Pull requests y trabajo pendiente

> Los PRs de la versión anterior (UI/UX vanilla) quedan referenciados en [docs/PULL_REQUEST_REVIEW.md](./docs/PULL_REQUEST_REVIEW.md). El nuevo frontend React vive en la rama `develop`.

| Pendiente | Prioridad |
|-----------|:---------:|
| Definir hosting/despliegue del React app | Alta |
| Aplicar índices de `schema.sql` en Supabase (rendimiento) | Alta |
| Separar columnas públicas/privadas (RLS / vista) | Alta (P0 de seguridad) |
| Roles de administración reales | Alta |
| Tests de integración del flujo de datos | Media |

---

## Arquitectura objetivo

Propuesta de mejoras incrementales (heredada de la auditoría previa, sigue vigente):

```mermaid
flowchart TD
    subgraph "Usuarios"
        U[Usuario público]
        A[Administrador]
    end

    subgraph "Frontend"
        WEB[SPA React]
    end

    subgraph "Supabase"
        DB[(PostgreSQL / con vista pública)]
        AUTH[Auth + Roles]
        ST[Storage - Restringido]
    end

    subgraph "Moderación y Auditoría (propuesto)"
        MOD[Cola de moderación]
        HIST[Historial de cambios]
    end

    U --> WEB
    A --> WEB
    WEB --> AUTH
    WEB --> DB
    DB -->|Vista pública sin datos sensibles| WEB
    DB -->|Datos completos solo admin| A
    MOD --> DB
    HIST --> DB

    style MOD fill:#90EE90,stroke:#333
    style HIST fill:#90EE90,stroke:#333
```

---

## Documentación especializada

> ⚠️ Los documentos de `docs/` describen la **versión anterior** (vanilla JS) y aún no reflejan el frontend React. Útiles para producto, datos, seguridad y arquitectura objetivo.

| Documento | Audiencia | Pregunta que responde |
|-----------|:---------:|----------------------|
| [HOW_THE_PROJECT_WORKS.md](./docs/HOW_THE_PROJECT_WORKS.md) | No técnicos | ¿Cómo funciona paso a paso? |
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Técnicos | Arquitectura de la versión anterior |
| [DATA_SOURCES_STORAGE_AND_HOSTING.md](./docs/DATA_SOURCES_STORAGE_AND_HOSTING.md) | Datos/infra | ¿De dónde vienen y dónde terminan los datos? |
| [AUDIT_CURRENT_STATE.md](./docs/AUDIT_CURRENT_STATE.md) | Líderes y auditores | ¿Qué riesgos y brechas existen? |
| [PULL_REQUEST_REVIEW.md](./docs/PULL_REQUEST_REVIEW.md) | Mantenedores | PRs de la versión anterior |
| [RECOMMENDED_BACKLOG.md](./docs/RECOMMENDED_BACKLOG.md) | Equipo | ¿Qué hacer y en qué orden? |
| [AUDIT_EXECUTION_LOG.md](./docs/AUDIT_EXECUTION_LOG.md) | Auditores | ¿Cómo se ejecutó la revisión? |

### ¿Por dónde comenzar?

- **Familiar o ciudadano**: [Cómo funciona](#cómo-funciona-para-una-persona-no-técnica).
- **Frontend**: [Estructura de código](#estructura-de-código-feature-first), [Modos de operación](#modos-de-operación) y [Flujo de búsqueda](#flujo-técnico-de-una-búsqueda).
- **Datos**: [Arquitectura de datos](#arquitectura-de-datos) y [DATA_SOURCES_STORAGE_AND_HOSTING.md](./docs/DATA_SOURCES_STORAGE_AND_HOSTING.md).
- **Seguridad**: [Seguridad y privacidad](#seguridad-y-privacidad) y [AUDIT_CURRENT_STATE.md](./docs/AUDIT_CURRENT_STATE.md).

---

## Contribuir

### Reportar problemas

Abrí un [issue](https://github.com/Open-Vzla-SOS/aquiestoyvenezuela-web/issues) describiendo el problema, pasos para reproducir y comportamiento esperado.

### Enviar cambios

1. Creá una rama descriptiva desde `develop`.
2. Probá tus cambios: `npm test`, `npm run lint`, `npm run build`.
3. Enviá un Pull Request a `develop`.

### Buenas prácticas

- Identificadores en inglés; textos de UI en español (i18n); CSS en `rem`.
- No incluyas claves, tokens ni datos reales en commits — `.env` está en `.gitignore`; usá `.env.example` como template.
- Mantené la arquitectura feature-first y la capa de mapeo en la frontera de datos.

---

## Contacto

- **Repositorio**: [github.com/Open-Vzla-SOS/aquiestoyvenezuela-web](https://github.com/Open-Vzla-SOS/aquiestoyvenezuela-web)
- **Sitio web**: [aquiestoyvenezuela.com](https://aquiestoyvenezuela.com) (versión anterior, si está desplegada)
