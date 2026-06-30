> ⚠️ **Documento de la versión anterior (vanilla JS).** El frontend se migró a **React + Vite + TypeScript** (rama `develop`). Para la arquitectura vigente ver [../README.md](../README.md) y [architecture.md](./architecture.md). Este archivo se conserva como referencia histórica.

# Auditoría de estado actual — Aquí Estoy Venezuela

> Hallazgos, riesgos, brechas y material para revisión transversal.
> Los detalles técnicos que podrían facilitar abuso o exposición del sistema se mantienen fuera de la documentación pública hasta que los hallazgos hayan sido corregidos.

## Audiencia

Líderes, auditores, producto, datos, seguridad, desarrollo, DevOps, QA y operaciones.

## Qué responde este documento

Qué riesgos son prioritarios, qué decisiones requieren acuerdo y qué tareas corresponden a cada área.

## Estado y fecha de revisión

- Fecha: 2026-06-29.
- Rama: `docs/audit-and-current-architecture`.
- Referencia local: `8d7dfcb442772099958efc8578db124a7b3a7bff`.
- Estado: revisión documental Codex; no confirma despliegue productivo ni sustituye validación humana.

> Reauditoría independiente (segunda pasada). Rama: `docs/audit-and-current-architecture`. Commit base: `8d7dfcb`.
> Solo se auditó el repositorio `aquiestoyvenezuela-web`.

---

## Metodología

Esta auditoría fue ejecutada por 8 subagentes especializados trabajando secuencialmente:
cartógrafo, analista funcional, revisor frontend/UX/accesibilidad, auditor backend/seguridad,
auditor de datos, auditor DevOps, revisor de PRs/Git, e ingeniero QA.

Cada subagente produjo evidencia independiente verificada contra código, Git, configuración y
pruebas locales. Los hallazgos P0 y P1 recibieron revisión cruzada entre al menos dos auditores.

### Clasificación de evidencia

| Etiqueta | Significado |
|:--------:|-------------|
| **Verificado en código** | El código existe en el repositorio y fue revisado |
| **Probado localmente** | Se ejecutó y verificó en entorno local (sandbox, node, docker) |
| **Observado en HTML** | Evidencia proveniente del DOM serializado de producción |
| **Configurado, no verificado** | Existe configuración en archivos pero no se pudo verificar operación |
| **No encontrado** | Se buscó y no existe evidencia en el repositorio |
| **No verificable** | Requiere acceso a producción o Supabase que no está disponible |

### Limitaciones de la auditoría

- Sin acceso al proyecto Supabase activo (no se verificó RLS real, Auth, Edge Function deploy, Storage)
- Sin acceso al servidor de producción (no se verificó dominio, SSL operativo, Docker corriendo)
- Sin credenciales (no se verificó autenticación real)
- Sin suite de tests (todas las validaciones son estáticas o sandbox)
- HTML observado como evidencia secundaria (no es el index.html del repositorio)
- Ponytail no disponible — auditoría manual de sobreingeniería

---

## Matriz de revisores

| Área | Revisor | Evidencia principal | Hallazgos validados | Confianza |
|------|---------|--------------------|--------------------|:---------:|
| Estructura y baseline | Cartógrafo | git ls-tree, diff, worktree | 11 hallazgos | Alta |
| Funcional y producto | Analista funcional | index.html, app.js, schema.sql, HTML obs. | 20 hallazgos | Alta |
| Frontend, UX, accesibilidad | Frontend specialist | index.html, style.css, app.js, Playwright snaps | 9 hallazgos + 10 WCAG | Alta |
| Backend, Supabase, seguridad | Security auditor | api/index.ts, schema.sql, app.js | 9 hallazgos + correcciones | Alta |
| Calidad de datos | Data quality auditor | app.js (CSV), schema.sql, HTML obs. | 9 patrones de anomalías | Alta |
| DevOps, Docker, Nginx | DevOps auditor | Dockerfile, compose, nginx.conf | 9 hallazgos | Alta |
| PRs y Git | PR/Git reviewer | gh CLI, GitHub API | 2 PRs analizados | Alta |
| QA y validación local | QA engineer | node, sandbox, grep, compose config | 12 pruebas ejecutadas | Alta |

---

## Hallazgos principales

### P0 — Críticos (bloquean uso con datos reales)

| ID | Hallazgo | Área | Evidencia |
|----|----------|------|-----------|
| **SEC-01** | Controles insuficientes de acceso a datos — política de lectura demasiado permisiva | Seguridad | Verificado en schema.sql |
| **SEC-02** | Validación incompleta de privilegios administrativos — no se distingue entre niveles de acceso | Seguridad | Verificado en API serverless |
| **SEC-03** | Controles demasiado permisivos para operaciones de escritura y eliminación | Seguridad | Verificado en schema.sql |
| **BUG-01** | Panel de administración no visible por duplicación de identificador en el HTML | Frontend | Verificado en index.html y app.js |
| **BUG-02** | El contenedor no puede iniciar con la configuración actual de redirección HTTPS | DevOps | Verificado en configuración de servidor web y orquestación |
| **DAT-01** | Proceso de importación masiva que puede sobrescribir estados previamente verificados | Datos | Verificado en app.js |
| **DAT-02** | Mecanismo de identificación de columnas en importación propenso a asignaciones incorrectas | Datos | Verificado en app.js |

### P1 — Altos

| ID | Hallazgo | Área |
|----|----------|------|
| **SEC-04** | Sin tabla de auditoría de cambios | Seguridad |
| **SEC-05** | Inserción pública sin moderación | Seguridad |
| **DAT-03** | Documentos de identidad duplicados por diferencias de formato entre métodos de ingreso | Datos |
| **DAT-04** | Números de documento en campo de nombre | Datos |
| **DAT-05** | Valores de edad en campo de ubicación | Datos |
| **FUN-01** | Sin acceso visible a la funcionalidad de reporte sin realizar una búsqueda previa | Funcional |
| **FUN-02** | La prevención de duplicados usa coincidencia parcial — posible falsos positivos | Funcional |
| **INF-01** | Información de estructura de datos incluida en artefactos de despliegue | DevOps |
| **INF-02** | Sin automatización de CI/CD | DevOps |
| **TST-01** | Sin pruebas automatizadas | Calidad |

### P2 — Medios

| ID | Hallazgo | Área |
|----|----------|------|
| **SEC-06** | Sin límite de velocidad en la API | Seguridad |
| **SEC-07** | Sin verificación humana en formularios públicos | Seguridad |
| **SEC-08** | Almacenamiento de archivos con permisos demasiado amplios | Seguridad |
| **SEC-09** | Sin eliminación reversible | Seguridad |
| **SEC-10** | Información de error expuesta en respuestas de API | Seguridad |
| **SEC-11** | Dependencias externas sin verificación de integridad | Seguridad |
| **ARC-01** | Diferencias entre versiones de assets en repositorio y sitio público | Arquitectura |
| **ARC-02** | Configuración de proxy a servicio no definido en la orquestación | Infra |
| **ARC-03** | Múltiples caminos de ejecución que requieren sincronización | Arquitectura |
| **ARC-04** | Código concentrado en un solo archivo de gran tamaño | Código |
| **FUN-03** | Filtro por apellido con funcionamiento limitado | Funcional |
| **FUN-04** | Estadísticas inconsistentes entre totales y suma de estados | Funcional |

---

## Correcciones a la auditoría anterior

| Error previo | Corrección | Evidencia |
|-------------|------------|-----------|
| "RLS a nivel de columna" como solución | **Incorrecto.** RLS controla filas, no columnas. Soluciones correctas: vistas, funciones, selección explícita. | Documentación PostgreSQL |
| Clave de acceso público tratada como secreta | **Es publicable por diseño.** Está diseñada para uso en cliente bajo políticas de acceso. La clave de servicio es el verdadero secreto. | Documentación Supabase |
| CORS como solución a exposición de datos | **Incorrecto.** CORS solo limita navegadores. Scripts y herramientas de línea de comandos lo ignoran. | Especificación HTTP |
| "No hay cifrado en reposo" porque no hay código crypto | **Injustificado.** El proveedor ofrece cifrado administrado. | Documentación del proveedor |
| "No hay backups" porque no hay scripts | **Injustificado.** El proveedor ofrece recuperación a un punto en el tiempo. No se pudo verificar si está habilitado. | Documentación del proveedor |
| Proxy Nginx como P0 | **Corregido a P2.** El frontend se comunica directamente con la API, no usa el proxy. Es configuración sin efecto. | app.js |
| Falta de tests como P0 | **Corregido a P1.** Crítico pero no bloquea uso inmediato. | Análisis de impacto |
| El contenedor "copia todos los archivos necesarios" | **Incorrecto.** Falta copiar un archivo requerido para la funcionalidad administrativa. | Dockerfile |

---

## Anomalías del HTML observado

El archivo de HTML observado contiene datos reales de producción. Se identificó:

1. **DOM serializado post-ejecución JS** (contiene tarjetas renderizadas, estadísticas con valores, elementos dinámicos)
2. **Versiones de assets divergentes**: CSS y JS en producción tienen números de versión superiores a los del repositorio
3. **Stats inconsistentes**: el total no coincide con la suma de estados individuales
4. **Anomalías de campos**: documentos de identidad vacíos, ubicaciones con valores de edad, nombres con números de documento
5. **Duplicación de identificador HTML** confirmado en el sitio servido
6. **Errores de CORS** en la API serverless registrados en consola

---

## Pruebas ejecutadas

| Prueba | Resultado |
|--------|:--------:|
| `git ls-tree -r --name-only HEAD` | ✅ 22 archivos trackeados |
| `git diff HEAD origin/main -- <infra files>` | ✅ Sin diferencias (baseline = HEAD) |
| `docker compose config` | ✅ YAML válido |
| `node --check static/js/app.js` | ✅ Sin errores de sintaxis |
| Sandbox mode (búsqueda, stats, admin login) | ✅ Funcional |
| `git diff --check` | ❌ 27 trailing whitespace en README |
| HTML duplicate ID check | ❌ ID duplicado en panel de administración |
| Mermaid syntax check | ✅ 11 bloques sin errores |
| `.gitignore` effectiveness | ✅ `config.js` y `.env` correctamente ignorados |
| CSV column mapping simulation | ❌ Bug confirmado (coincidencia por substrings) |

---

## Matriz de cobertura de la solicitud original

| Requisito original | Documento y sección | Estado | Evidencia |
|-------------------|---------------------|:------:|-----------|
| Qué hace la plataforma | README: Resumen ejecutivo | ✅ | Código + sandbox |
| Cómo se usa | README + HOW_THE_PROJECT_WORKS.md | ✅ | Código + sandbox |
| Cómo viaja un dato | README: Origen y destino | ✅ | Código |
| De dónde proviene la información | README + DATA_SOURCES | ✅ | Código |
| Cómo se valida | README + AUDIT | ✅ | Código (con limitaciones documentadas) |
| Dónde se guarda | README + DATA_SOURCES | ✅ | Código |
| Qué puede ver el público | README: Seguridad | ✅ | schema.sql RLS |
| Qué puede modificar un administrador | README: Capacidades | ✅ | Código |
| Cómo se importan listados | README + DATA_SOURCES | ✅ | Código (con bugs documentados) |
| Qué ocurre al ser localizado | README + HOW_THE_PROJECT_WORKS | ✅ | Código |
| Cómo se despliega | README: Despliegue | ⚠️ | Configurado, no verificado |
| Qué se verificó | README + AUDIT_EXECUTION_LOG | ✅ | Esta auditoría |
| Qué NO se verificó | README + AUDIT_EXECUTION_LOG | ✅ | Esta auditoría |
| Problemas críticos | README + AUDIT | ✅ | 7 hallazgos P0 |
| Trabajo pendiente | README + RECOMMENDED_BACKLOG | ✅ | 5 fases |
| Arquitectura actual | README + ARCHITECTURE | ✅ | Basada en código |
| Arquitectura objetivo | README + ARCHITECTURE | ✅ | Propuesta, separada |
| PRs que requieren atención | README + PULL_REQUEST_REVIEW | ✅ | #12 y #13 |

---

## Revisión conjunta con equipos técnicos y de proyecto

> Material base para una reunión transversal de revisión de hallazgos, arquitectura y prioridades.

## Objetivo de la reunión

Validar los hallazgos de la reauditoría, acordar prioridades, definir responsabilidades por área y establecer el plan de acción para mitigar los riesgos que bloquean el uso del sistema con datos reales.

**Decisiones que deberían obtenerse:**
- Qué datos son públicos y cuáles deben protegerse
- Si se mantiene el respaldo directo a la base de datos o se centraliza en la API serverless
- Qué hacer con los PRs #12 y #13
- Cómo se corrige el bug del panel administrativo
- Qué política de moderación y retención se aplica

## Participantes recomendados

| Área | Rol en la reunión |
|------|-------------------|
| Coordinación general | Facilita y valida prioridades |
| Product Manager | Decide qué datos son públicos, flujo de moderación, estados del caso |
| Project Manager / PMO | Define responsables, hitos y dependencias |
| Arquitectura | Define frontera de API, separación pública/privada, arquitectura objetivo |
| Frontend | Corrige bugs HTML, accesibilidad, selectores, PRs |
| Backend | Centraliza validaciones, autorización, auditoría |
| Datos | Normaliza documentos, valida columnas, trazabilidad de importaciones |
| Seguridad y privacidad | Revisa políticas de acceso, roles, límites de velocidad, protección de menores |
| Infraestructura y DevOps | Valida Docker, hosting, CI/CD, backups, monitoreo |
| QA | Define estrategia de pruebas, automatiza flujos críticos |
| Operaciones | Define proceso de revisión de reportes y escalamiento |
| Privacidad o asesoría legal | Si corresponde, revisa cumplimiento de protección de datos |

## Material previo

| Participante o área | Documento | Secciones recomendadas |
|---------------------|-----------|----------------------|
| Producto | README.md | Resumen ejecutivo, Capacidades, Calidad de datos |
| Proyectos | RECOMMENDED_BACKLOG.md | Fases, dependencias, roadmap |
| Arquitectura | architecture.md | Modos de operación, decisiones, riesgos |
| Frontend | architecture.md + AUDIT_CURRENT_STATE.md | Frontend, BUG-01, accesibilidad |
| Backend | architecture.md + AUDIT_CURRENT_STATE.md | Edge Function, seguridad, SEC-02 |
| Datos | DATA_SOURCES_STORAGE_AND_HOSTING.md | Calidad de datos, importación CSV |
| Seguridad | AUDIT_CURRENT_STATE.md | Hallazgos P0 y P1, políticas de acceso, credenciales |
| DevOps | DATA_SOURCES_STORAGE_AND_HOSTING.md + AUDIT_CURRENT_STATE.md | Infraestructura, BUG-02, INF-01 |
| QA | AUDIT_EXECUTION_LOG.md | Pruebas ejecutadas, limitaciones |
| Operaciones | HOW_THE_PROJECT_WORKS.md + AUDIT_CURRENT_STATE.md | Flujos, limitaciones, calidad |

## Resumen ejecutivo para la reunión

| Tema | Estado actual | Riesgo | Decisión necesaria |
|------|:------------:|:------:|-------------------|
| Datos públicos y privados | Acceso de lectura sin restricción por campo | P0 | Qué columnas son públicas y cuáles requieren autenticación |
| Registro público | Cualquier persona puede registrar sin verificación | P1 | Si se requiere moderación antes de publicar |
| Moderación | No existe — los reportes se publican inmediatamente | P1 | Definir flujo de aprobación y responsables |
| Calidad de datos | Campos intercambiados, documentos vacíos, formatos inconsistentes | P1 | Definir validaciones mínimas y proceso de corrección |
| Importación de archivos | Fuerza un estado que puede sobrescribir datos verificados | P1 | Si se respeta el estado original o se preserva el existente |
| Administración | Panel no visible por bug de ID duplicado | P0 | Confirmar el bug y priorizar el fix |
| Arquitectura API/respaldo | Dos caminos: API serverless y acceso directo a datos | P2 | Si se mantiene el respaldo o se centraliza |
| Base de datos y políticas de acceso | Lectura e inserción públicas sin restricción | P0 | Qué política de acceso se aplica |
| Fotografías | Configurado pero sin interfaz de carga | P2 | Si se implementa subida de fotos y con qué restricciones |
| Despliegue | Contenedor con error en configuración, sin CI/CD | P0 | Cómo se despliega y dónde |
| Testing | Sin pruebas automatizadas | P1 | Qué estrategia de testing se adopta |
| Pull requests | #12 y #13 abiertos, en conflicto, sin revisiones | P2 | Orden de merge y coordinación entre autores |

## Arquitectura levantada

### Resumen de la arquitectura actual

SPA vanilla JS (HTML/CSS/JS sin framework ni build) que se comunica con Supabase como backend. Tiene tres modos de operación: API serverless (preferido), acceso directo a datos (respaldo), y almacenamiento local (sandbox sin backend).

### Diagrama ejecutivo — arquitectura actual

```mermaid
flowchart TD
    U[Usuario público] --> WEB[SPA — Navegador]
    A[Administrador] --> WEB

    WEB -->|Preferido| EF[API serverless]
    WEB -->|Respaldo| DB[(Base de datos)]
    WEB -.->|Sin config| LS[Almacenamiento local — Sandbox]

    EF --> DB
    EF --> AUTH[Autenticación]

    WEB -->|Enlace| WA[WhatsApp — solo deep link]

    style LS fill:#eee,stroke:#999,stroke-dasharray: 5 5
    style WA fill:#eee,stroke:#999,stroke-dasharray: 5 5
```

### Diagrama ejecutivo — arquitectura objetivo

```mermaid
flowchart TD
    U[Usuario público] --> WEB[SPA — Navegador]
    A[Administrador] --> WEB

    WEB --> CAP[Verificación humana] --> RL[Límite de velocidad] --> EF[API serverless]
    WEB --> AUTH[Autenticación + Roles]

    EF --> MOD[Cola de moderación] --> DB[(Base de datos + Vista pública)]
    EF --> HIST[Historial de cambios] --> DB

    DB -->|Vista pública sin datos sensibles| WEB
    DB -->|Datos completos solo admin| A

    ST[Almacenamiento restringido] --> AUTH

    style CAP fill:#90EE90,stroke:#333
    style RL fill:#90EE90,stroke:#333
    style MOD fill:#90EE90,stroke:#333
    style HIST fill:#90EE90,stroke:#333
```

> Componentes verdes son propuestos. Ver [architecture.md](./architecture.md) para el detalle técnico.

### Tabla comparativa

| Área | Arquitectura actual | Arquitectura objetivo | Brecha |
|------|---------------------|----------------------|--------|
| Frontend | SPA vanilla JS, monolítico | SPA modular con separación de responsabilidades | Media |
| API | API serverless con respaldo directo a datos | API serverless como única frontera | Alta |
| Datos | Tabla única con lectura pública sin restricción | Vista pública + tabla base con acceso restringido | Alta |
| Autenticación | Email + contraseña | Email + contraseña + roles (admin, moderador, visor) | Alta |
| Autorización | Validación que no distingue niveles de privilegio | Verificación de rol real en cada endpoint | Crítica |
| Almacenamiento | Permisos demasiado amplios | Restringido con validación de tipo y tamaño | Media |
| Infraestructura | Contenedor con error, sin CI/CD | Contenedor funcional + CI/CD + staging | Alta |
| Observabilidad | Sin monitoreo ni logs | Verificación de salud + registro estructurado + alertas | Alta |
| Auditoría | Sin historial de cambios | Tabla de auditoría con registro automático | Alta |

## Hallazgos que requieren acuerdo

| ID | Hallazgo | Áreas involucradas | Decisión requerida | Riesgo de postergar |
|----|----------|-------------------|-------------------|---------------------|
| SEC-01 | Datos sensibles expuestos | Producto, Seguridad, Backend | Qué columnas son públicas | Exposición continua de datos personales |
| SEC-02 | Validación de privilegios incompleta | Backend, Seguridad | Cómo se implementan roles | Acceso no autorizado a funciones administrativas |
| BUG-01 | Panel admin no visible | Frontend, Producto | Confirmar y priorizar el fix | Administradores no pueden operar |
| BUG-02 | Contenedor no inicia | DevOps, Infraestructura | Cómo se gestiona TLS | No se puede desplegar vía contenedor |
| DAT-01 | Importación sobrescribe datos verificados | Datos, Backend, Producto | Si se preserva el estado existente | Pérdida de datos de localización |
| DAT-02 | Identificación de columnas propensa a error | Datos, Frontend | Si se cambia a coincidencia exacta | Campos intercambiados |
| FUN-01 | Sin acceso visible a funcionalidad de reporte | Producto, Frontend | Si se agrega botón global | Ciudadanos no pueden reportar sin buscar primero |

## Preguntas abiertas

### Producto

- Qué información debe mostrarse públicamente y cuál debe protegerse
- Qué significa que un caso esté "verificado"
- Si los reportes se publican inmediatamente o requieren moderación
- Qué estados necesita el caso además de los actuales
- Quién puede corregir información incorrecta

### Datos

- Cuál es la fuente oficial de datos
- Cómo se identifica un duplicado de forma confiable
- Cómo se corrigen registros incompletos o con campos intercambiados
- Cómo se evita sobrescribir estados verificados durante importaciones
- Qué trazabilidad debe conservarse para cada registro

### Seguridad y privacidad

- Qué campos deben ser privados
- Cómo se protege la información de menores de edad
- Qué permisos requiere cada rol administrativo
- Qué política de retención se necesita
- Cómo se atienden solicitudes de corrección o eliminación de datos

### Arquitectura y desarrollo

- Si debe mantenerse el respaldo directo a la base de datos o centralizar en la API serverless
- Cuál será la frontera oficial de API
- Cómo se separa información pública y privada a nivel de base de datos
- Qué ambientes se necesitan (producción, staging, desarrollo)
- Qué componentes deben desplegarse y en qué orden

### Infraestructura

- Dónde está desplegado realmente el sistema actualmente
- Cómo se gestionan credenciales y variables de entorno
- Cómo se realizan backups y con qué frecuencia
- Cómo se monitorea la disponibilidad
- Cómo se revierte un despliegue fallido

### Operación y proyecto

- Quién revisa reportes públicos antes de su publicación (si se implementa moderación)
- Quién valida las fuentes de datos para importación
- Qué SLA se espera para actualizaciones de estado
- Cómo se escalan incidentes de seguridad o datos
- Cómo se gestionan las prioridades entre correcciones de bugs y nuevas funcionalidades

## Tareas recomendadas por área

> Ver [RECOMMENDED_BACKLOG.md](./RECOMMENDED_BACKLOG.md) para el detalle completo de cada tarea.

| Área | Tarea recomendada | Prioridad | Dependencias | Resultado esperado | Referencia |
|------|-------------------|:---------:|:------------:|-------------------|:----------:|
| Frontend | Corregir duplicación de identificador en panel de administración | P0 | Ninguna | Panel admin visible tras login | BUG-01 |
| DevOps | Corregir configuración de servidor web para que el contenedor pueda iniciar | P0 | Ninguna | Contenedor funcional | BUG-02 |
| Backend | Implementar verificación de roles en endpoints administrativos | P0 | Definir roles | Solo administradores pueden modificar | SEC-02 |
| Seguridad | Crear vista pública sin columnas sensibles | P0 | Decisión de producto | Datos privados no expuestos | SEC-01 |
| Datos | Corregir importación para no forzar estado | P1 | Ninguna | Preservar estados verificados | DAT-01 |
| Datos | Cambiar identificación de columnas a coincidencia exacta | P1 | Ninguna | Campos correctos | DAT-02 |
| Frontend | Agregar acceso visible a funcionalidad de reporte | P1 | Ninguna | Ciudadanos pueden reportar | FUN-01 |
| Backend | Implementar tabla de auditoría | P1 | T-101 | Historial de cambios | SEC-04 |
| Producto | Definir qué datos son públicos | P0 | Ninguna | Criterio para vista pública | SEC-01 |
| Producto | Definir flujo de moderación | P1 | Decisión de producto | Reportes revisados antes de publicar | SEC-05 |
| DevOps | Implementar CI/CD mínimo | P2 | Ninguna | Deploy automatizado | INF-02 |
| QA | Definir estrategia de pruebas | P1 | Ninguna | Suite de tests inicial | TST-01 |
| Datos | Normalizar documentos de identidad en todas las vías | P1 | Ninguna | Un documento = un registro | DAT-03 |
| Seguridad | Implementar límite de velocidad | P2 | Ninguna | Protección contra abuso | SEC-06 |
| Seguridad | Implementar verificación humana | P2 | Ninguna | Prevención de spam | SEC-07 |

## Matriz de decisiones

| ID | Decisión | Opciones | Recomendación de auditoría | Área que decide | Fecha objetivo |
|----|----------|----------|---------------------------|-----------------|:--------------:|
| DEC-01 | Qué columnas son públicas | (a) Solo nombre+estado+ubicación (b) Todo menos teléfono y observaciones (c) Actual | Opción (a) | Producto + Seguridad | Por definir en reunión |
| DEC-02 | Cómo separar datos públicos/privados | (a) Vista pública (b) Select explícito en API (c) Tabla separada | (a) + (b) | Arquitectura + Backend | Por definir en reunión |
| DEC-03 | Si se mantiene el respaldo directo | (a) Mantener (b) Eliminar (c) Mantener con validaciones adicionales | (c) | Arquitectura | Por definir en reunión |
| DEC-04 | Orden de merge PR #12 y #13 | (a) #13 primero (b) #12 primero (c) PR de integración | (a) | Frontend + Mantenedores | Por definir en reunión |
| DEC-05 | Política de moderación | (a) Sin moderación (b) Moderación obligatoria (c) Moderación opcional | (b) | Producto | Por definir en reunión |
| DEC-06 | Cómo se gestiona TLS en contenedor | (a) TLS en contenedor (b) Proxy reverso externo (c) Sin TLS | (b) | DevOps | Por definir en reunión |
| DEC-07 | Estrategia de testing | (a) Sin tests (b) Tests unitarios mínimos (c) Suite completa | (b) | QA + Arquitectura | Por definir en reunión |

## Agenda propuesta (60-90 minutos)

| Tiempo | Tema | Resultado esperado |
|------:|------|-------------------|
| 5 min | Contexto y objetivo de la reunión | Alineamiento sobre el propósito |
| 10 min | Estado actual del proyecto | Validación de hallazgos P0 |
| 15 min | Arquitectura actual y brechas | Acuerdo sobre arquitectura objetivo |
| 15 min | Seguridad, privacidad y calidad de datos | Decisiones DEC-01 a DEC-05 |
| 10 min | Pull requests y riesgos técnicos | Decisión DEC-04 |
| 15 min | Backlog y prioridades | Acuerdo de prioridades P0 y P1 |
| 10 min | Decisiones y próximos pasos | Responsables y fechas objetivo |

## Resultados esperados

La reunión debería terminar con:
- Hallazgos P0 validados o descartados
- Decisiones registradas en la matriz de decisiones
- Prioridades acordadas para P0 y P1
- Responsables por área definidos por el equipo
- Dependencias identificadas
- Tareas convertibles en issues de GitHub
- Fecha de siguiente revisión
- Riesgos aceptados o mitigados explícitamente
- Arquitectura objetivo validada o enviada a revisión

## Acta de reunión

```markdown
## Acta de revisión

- Fecha:
- Participantes:
- Facilitador:
- Objetivo:

### Decisiones

| ID | Decisión | Área responsable | Fecha objetivo |
|---|---|---|---|

### Acciones

| ID | Acción | Área | Prioridad | Dependencia | Estado |
|---|---|---|---|---|---|

### Riesgos aceptados

| Riesgo | Justificación | Condición de revisión |
|---|---|---|

### Temas pendientes

| Tema | Información necesaria | Próxima acción |
|---|---|---|

### Próxima reunión

- Fecha:
- Objetivo:
```

## Estados documentales usados

| Estado | Significado |
|---|---|
| Verificado en código | Confirmado en archivos del repositorio local. |
| Probado localmente | Ejecutado en esta revisión y observado localmente. |
| Observado | Visto en evidencia externa o herramienta, indicando fecha/fuente. |
| Configurado, no verificado | Existe configuración, pero no se probó el servicio real. |
| Documentado, no implementado | Aparece en documentación, no se encontró implementación. |
| Propuesto | Recomendación o arquitectura objetivo. |
| No encontrado | Se buscó evidencia y no apareció. |
| No verificable | Requiere acceso, ambiente o decisión fuera de esta revisión. |
