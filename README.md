# Aquí Estoy Venezuela — Auditoría de Arquitectura

> Documento de arquitectura verificada en repositorios, estado del ecosistema multi-repositorio, y guía de navegación.

**Rama**: `docs/auditoria-arquitectura-20260630`
**Fecha de revisión**: 2026-06-30
**Auditor**: harrysxavio (auditoría automatizada vía Codex)
**Repositorios revisados**: 7 de 7 (todos los repositorios de Open-Vzla-SOS)
**Alcance**: Código, configuración, documentación, issues, PRs y arquitectura declarada

> ⚠️ **Nota sobre el alcance**: Esta auditoría verificó el código y la configuración en los repositorios de GitHub. La infraestructura Azure y los servicios desplegados **no pudieron verificarse directamente** porque el entorno de auditoría no contaba con Azure CLI ni sesión autenticada. Las afirmaciones sobre infraestructura desplegada se basan en documentación y mensajes internos del equipo, no en inspección directa de recursos.

---

## 1. Audiencia

Este documento está escrito para múltiples audiencias:

- **Ciudadanía y familiares**: Entender qué hace la plataforma y cómo usarla.
- **Organizaciones de apoyo y voluntarios**: Comprender el flujo de datos y cómo colaborar.
- **Desarrolladores**: Localizar código, entender la arquitectura y contribuir con seguridad.
- **Administradores de sistema**: Conocer el despliegue declarado y las brechas identificadas.
- **Responsables de datos y seguridad**: Evaluar riesgos, exposición de datos y controles.
- **Gestión de proyecto**: Estado actual del código, riesgos y documentación especializada.

---

## 2. Qué responde este documento

Qué es el proyecto, qué componentes están verificados en los repositorios, qué está declarado pero sin evidencia de implementación, qué contradicciones existen entre la documentación de arquitectura y el código, y qué camino seguir.

**Principio**: No documentamos lo que "parece que debería existir". Documentamos lo que está verificado mediante código y configuración en los repositorios, lo declarado por el equipo, lo planificado, y las contradicciones encontradas.

---

## 3. Estado y fecha de revisión

| Campo | Valor |
|---|---|
| Fecha y hora | 2026-06-30 10:30 UTC-4 |
| Repositorios revisados | 7 de 7 |
| Ramas revisadas | `main` en todos los repositorios |
| Acceso disponible | GitHub (admin en todos los repos), web pública |
| Acceso NO disponible | Azure (CLI no instalado), GitHub Project #1 (token sin `read:project`) |
| Estado general del producto | **MVP en desarrollo activo, con servicios públicos operando** |

**Clasificación**: La plataforma tiene un frente público respondiendo en `aquiestoyvenezuela.com`. Los repositorios contienen código funcional para búsqueda, registro de personas, scraping, y una API de administración. La arquitectura documentada en `infrastructura` describe un diseño que difiere del código encontrado en los repositorios.

---

## 4. Resumen ejecutivo

| Pregunta | Respuesta breve |
|---|---|
| **¿Qué hace?** | Permite buscar personas reportadas, registrar desaparecidos, y que administradores gestionen estados e importen listados. |
| **¿Quién lo usa?** | Ciudadanos (búsqueda y reporte), administradores (gestión), voluntarios (scraping de datos). |
| **¿De dónde vienen los datos?** | Formulario público web, importación CSV por admin, scraping de sitios web venezolanos, carga de archivos. |
| **¿Dónde se guardan?** | Dos bases de datos PostgreSQL independientes (Supabase y servidor directo), sin sincronización verificada entre ambas. |
| **¿Qué puede ver el público?** | Información de personas incluyendo campos que requieren mayor protección según prácticas estándar de privacidad. |
| **¿Qué puede hacer un administrador?** | Iniciar sesión, actualizar estados, eliminar registros, importar archivos CSV. Los controles de privilegio requieren refuerzo. |
| **¿Qué está verificado?** | Código frontend, API serverless, esquema de base de datos, pipeline de scraping, API de administración. Contradicciones entre la arquitectura documentada y el código. |
| **¿Cuál es el principal riesgo actual?** | Exposición de datos que requieren mayor protección, validación incompleta de privilegios administrativos, credenciales gestionadas de forma insegura, y sistemas de datos desconectados sin sincronización garantizada. |

---

## 5. Navegación rápida

- [1. Audiencia](#1-audiencia)
- [4. Resumen ejecutivo](#4-resumen-ejecutivo)
- [7. Entender el proyecto en cinco minutos](#7-entender-el-proyecto-en-cinco-minutos)
- [9. Origen, recorrido y destino de los datos](#9-origen-recorrido-y-destino-de-los-datos)
- [10. Calidad y confiabilidad de la información](#10-calidad-y-confiabilidad-de-la-información)
- [11. Arquitectura técnica del proyecto](#11-arquitectura-técnica-del-proyecto)
- [12. Seguridad y privacidad](#12-seguridad-y-privacidad)
- [14. Riesgos críticos](#14-riesgos-críticos-ordenados)
- Documentos especializados: [docs/architecture.md](./docs/architecture.md) · [docs/data-flow.md](./docs/data-flow.md) · [docs/deployment.md](./docs/deployment.md) · [docs/project-status.md](./docs/project-status.md) · [docs/contributing.md](./docs/contributing.md) · [docs/technical-evidence.md](./docs/technical-evidence.md)

---

## 6. Capacidades actuales

### Verificado mediante código en los repositorios

| Capacidad | Repositorio | Evidencia |
|---|---|---|
| Búsqueda de personas por nombre o cédula | `aquiestoyvenezuela-web` | `app.js`, Edge Function |
| Filtros por estado, edad, ubicación, tipo de lugar | `aquiestoyvenezuela-web` | `app.js` |
| Registro público de desaparecidos vía formulario web | `aquiestoyvenezuela-web` | `app.js`, Edge Function |
| Importación CSV por administrador | `aquiestoyvenezuela-web` | `app.js` (PapaParse) |
| Modo sandbox/demo sin backend | `aquiestoyvenezuela-web` | `app.js` (localStorage) |
| Scraping automatizado de fuentes web venezolanas | `aevscraping` | `run_daily.py`, scrapers |
| Consolidación y exportación de datos | `aevscraping` | `generate_xlsx.py` |
| API de administración para carga de archivos | `vzlaAPI` | Código PHP |
| Carga masiva de archivos CSV, XLS, XLSX | `vzlaAPI` | `post_carga_doc.php` |
| Contenedor Docker con Nginx para servir la SPA | `aquiestoyvenezuela-web` | `Dockerfile`, `docker-compose.yml` |

### Parcialmente implementado

| Capacidad | Estado | Detalle |
|---|---|---|
| Limpieza de datos del scraping | Notebook existe en `aevdata_cleaning`, exportación pendiente | Proceso manual |
| Detección de duplicados por cédula | Usa coincidencia parcial — falsos positivos posibles | `app.js` |
| Panel de administración | Error que impide su visualización — requiere corrección | `index.html` |
| Servicio web con HTTPS | Configurado en Nginx, requiere ajustes para operar correctamente | `nginx.conf`, `docker-compose.yml` |

### Declarado — documentado pero sin evidencia de implementación en repositorios

| Capacidad | Documentado en | Estado |
|---|---|---|
| Backend Django + Gunicorn | `infrastructura/readme.md` | Sin código Django en ningún repositorio |
| Orquestación con Docker Swarm multi-nodo | `infrastructura/infra.prd.md` | Solo existe `docker-compose.yml` standalone |
| Redis para caché y bloqueos distribuidos | `infrastructura/readme.md` | Sin código de integración en repositorios |
| Motor de búsqueda vectorial (pgvector) | `infrastructura/infra.prd.md` | No presente en el esquema SQL del repositorio |
| ETL programado con bloqueo distribuido | `infrastructura/infra.prd.md` | Sin implementación en repositorios |
| Backups automáticos de base de datos | `infrastructura/infra.prd.md` | Sin scripts de backup en repositorios |
| Infraestructura como código (Terraform) | `infrastructura/infra.prd.md` | Sin archivos `.tf` |
| Aprovisionamiento automatizado (Ansible) | `infrastructura/infra.prd.md` | Sin playbooks |
| CI/CD con GitHub Actions | `infrastructura/infra.prd.md` | Sin workflows en repositorios productivos |

### Planificado o documento de requisitos

| Capacidad | Fuente | Nota |
|---|---|---|
| Integración Telegram | PRD en `aquiestoyvenezuela.com` | Capacidad "NO esencial" según el PRD |
| WAF (Web Application Firewall) | `infrastructura/infra.prd.md` | Explícitamente marcado como "futuro" |
| CDC (Change Data Capture) | `infrastructura/infra.prd.md` | Explícitamente excluido del alcance inicial |

### No verificado — no se pudo confirmar ni descartar

| Capacidad | Por qué |
|---|---|
| Servicios Azure (Front Door, Load Balancer, Storage, Key Vault, Log Analytics, Container Registry) | Sin acceso a Azure |
| Despliegue del backend de administración | Sin acceso al servidor |
| Entorno Supabase productivo | Sin acceso al proyecto Supabase |
| Backups de base de datos en producción | Sin acceso a la infraestructura |
| Estado de tareas en GitHub Project #1 | Token actual sin permiso `read:project` |

---

## 7. Entender el proyecto en cinco minutos

### ¿Qué problema busca resolver?

En emergencias, la información de personas desaparecidas queda dispersa en redes sociales, chats de WhatsApp, llamadas y hojas de cálculo. Esta fragmentación dificulta encontrar datos. El proyecto busca centralizar esa información.

### ¿Cómo funciona en la práctica?

1. Una persona visita `aquiestoyvenezuela.com`.
2. Puede buscar personas por nombre o cédula.
3. Si no encuentra a alguien, puede reportarlo como desaparecido mediante un formulario.
4. Los datos se guardan en una base de datos PostgreSQL.
5. Los administradores pueden iniciar sesión, actualizar estados (Desaparecido ↔ Encontrado), eliminar registros o importar archivos CSV.
6. Paralelamente, un proceso de scraping recolecta datos de otros sitios web, los consolida y genera archivos para procesamiento.
7. Existe una API separada para la gestión administrativa de archivos y registros.

### ⚠️ Lo que el sistema no hace hoy

- **No modera reportes**: las publicaciones son inmediatas, sin revisión previa.
- **No verifica identidad de quien reporta**: no hay CAPTCHA ni verificación humana.
- **No guarda historial de cambios**: las modificaciones sobrescriben datos anteriores.
- **No restringe la visibilidad de todos los campos**: ciertos datos requieren mayor protección.
- **WhatsApp no procesa mensajes**: solo existe un enlace para compartir, no recibe ni responde consultas automáticamente.
- **No hay backups verificados en repositorios**: documentados pero sin scripts.
- **No hay monitoreo ni alertas automatizadas**.

---

## 8. Cómo funciona para una persona no técnica

### Buscar a una persona

1. Abrís `aquiestoyvenezuela.com` en tu navegador.
2. Ves tres números: total de reportados, personas buscadas y personas localizadas.
3. Escribís un nombre o cédula en el buscador.
4. Aparecen tarjetas con la información disponible de cada persona.
5. Si no hay resultados, podés reportar a la persona como desaparecida.

### Reportar a una persona desaparecida

1. Completás nombre y cédula (obligatorios).
2. Agregás edad, teléfono, ubicación y observaciones (opcionales).
3. El sistema verifica que no exista otra persona con esa misma cédula.
4. El reporte se guarda con estado "Desaparecido".

### Qué hace un administrador

1. Entra a la sección de administración e inicia sesión con email y contraseña.
2. Puede cambiar el estado de una persona (Desaparecido ↔ Encontrado).
3. Puede cargar un archivo CSV con muchos registros para importarlos.
4. Puede eliminar reportes (la eliminación es permanente, sin papelera de recuperación).

---

## 9. Origen, recorrido y destino de los datos

### Fuentes de datos

| Fuente | Canal | Repositorio | Automatizado |
|---|---|---|---|
| Formulario público en la web | Navegador → API serverless | `aquiestoyvenezuela-web` | Sí |
| Importación CSV por administrador | Panel admin → API serverless | `aquiestoyvenezuela-web` | Semi (disparo manual) |
| Scraping de sitios web | Scripts Python/Node.js → archivo → API | `aevscraping` | Sí (programado) |
| Carga masiva de archivos | POST multipart → API de administración | `vzlaAPI` | Semi (disparo manual) |
| Datos de demostración | localStorage del navegador | `aquiestoyvenezuela-web` | N/A |

### Destino de los datos

Se identificaron **dos sistemas de base de datos independientes** en el código de los repositorios:

| Sistema | Tipo | Repositorio |
|---|---|---|
| Base de datos principal (búsqueda pública) | PostgreSQL administrado | `aquiestoyvenezuela-web` |
| Base de datos administrativa | PostgreSQL directo | `vzlaAPI` |

No se encontró evidencia en los repositorios de sincronización automatizada entre ambos sistemas de datos.

### Diagrama de flujo de datos

```mermaid
flowchart LR
    subgraph ENTRADA["Entrada de datos"]
        WEB["Formulario web"]
        CSV["Importación CSV"]
        SCRAP["Scraping<br/>sitios web"]
        UPLOAD["Carga de archivos<br/>vía API administrativa"]
    end

    subgraph DB1["Base de datos principal"]
        P1[("Búsqueda pública")]
    end

    subgraph DB2["Base de datos administrativa"]
        P2[("Administración")]
    end

    WEB --> P1
    CSV --> P1
    SCRAP -->|archivo| UPLOAD
    UPLOAD --> P2

    P1 -.-|Sin sincronización<br/>verificada| P2

    style P1 fill:#a5d6a7,stroke:#2e7d32
    style P2 fill:#fff59d,stroke:#f9a825
```

---

## 10. Calidad y confiabilidad de la información

### Validaciones encontradas en el código

| Validación | Estado |
|---|---|
| Campos obligatorios (nombre y cédula) | Configurado en múltiples capas |
| Verificación de duplicado por cédula | Configurado — la coincidencia parcial puede generar falsos positivos |
| Normalización de cédula (eliminar puntuación) | Configurado en la API de administración |
| Normalización de nombres | Configurado en la API de administración |

### Problemas de calidad identificados

- **Cédulas duplicadas por diferencias de formato**: distintos métodos de ingreso aplican distintas normalizaciones.
- **Datos en campos incorrectos**: valores numéricos en campos de ubicación, prefijos en nombres de estados.
- **Comportamiento de reimportación**: el proceso de importación masiva puede sobrescribir estados previamente verificados.
- **Mapeo de columnas por coincidencia parcial**: el importador de archivos identifica columnas mediante substrings, lo que puede causar asignaciones incorrectas.
- **Sin registro de origen**: no se identifica de dónde provino cada registro en la base de datos principal.
- **Sin registro histórico de cambios**: las modificaciones no dejan trazabilidad de quién cambió qué ni cuándo.
- **Estadísticas inconsistentes en algunos contextos**: los totales pueden no coincidir con la suma de estados.

---

## 11. Arquitectura técnica del proyecto

### 11.1 Vista general

El ecosistema Open-Vzla-SOS está compuesto por **7 repositorios** en GitHub. El código encontrado muestra múltiples componentes de backend y dos sistemas de almacenamiento independientes. La arquitectura documentada en el repositorio `infrastructura` describe un diseño que difiere del código encontrado en los repositorios.

### 11.2 Diagrama de arquitectura verificada en repositorios

```mermaid
flowchart TD
    subgraph PUBLICO["Internet"]
        U[Usuario público]
        A[Administrador]
    end

    subgraph FRONTEND["Frontend — aquiestoyvenezuela-web"]
        NGINX["Servidor web<br/>VERIFICADO EN CÓDIGO"]
        SPA["SPA Vanilla JS<br/>VERIFICADO EN CÓDIGO"]
        SANDBOX["Modo sandbox/demo<br/>VERIFICADO EN CÓDIGO"]
    end

    subgraph BACKEND1["API serverless — aquiestoyvenezuela-web"]
        EF["Edge Function<br/>VERIFICADO EN CÓDIGO"]
        AUTH["Autenticación<br/>VERIFICADO EN CÓDIGO"]
        DB1[("Base de datos principal<br/>VERIFICADO EN CÓDIGO")]
    end

    subgraph BACKEND2["API administrativa — vzlaAPI"]
        API["API de administración<br/>VERIFICADO EN CÓDIGO"]
        DB2[("Base de datos administrativa<br/>VERIFICADO EN CÓDIGO")]
    end

    subgraph DATOS["Pipeline de datos"]
        SCRAP["Scraping<br/>VERIFICADO EN CÓDIGO"]
        CLEAN["Limpieza<br/>PARCIAL EN CÓDIGO"]
    end

    U --> NGINX --> SPA
    A --> SPA
    SPA -->|consulta| EF
    SPA -->|respaldo| DB1
    SPA --> AUTH
    EF --> DB1
    EF --> AUTH
    SCRAP -->|archivo| API --> DB2
    SCRAP --> CLEAN

    DB1 -.-|Sin sincronización<br/>verificada en código| DB2
```

**Leyenda**:
- ██ Sólido: Verificado mediante código en repositorios
- `- - -` Discontinuo: Parcialmente verificado en código
- `· · ·` Punteado: Declarado, sin evidencia en repositorios
- `-.-` Rayas y puntos: Sin conexión verificada

### 11.3 Componentes y responsabilidades

| Componente | Repositorio | Responsabilidad | Estado |
|---|---|---|---|
| Frontend SPA | `aquiestoyvenezuela-web` | Interfaz de usuario: búsqueda, formularios, administración | VERIFICADO EN CÓDIGO |
| API serverless | `aquiestoyvenezuela-web` | Endpoints REST: búsqueda, registro, actualización, importación | VERIFICADO EN CÓDIGO |
| Autenticación | `aquiestoyvenezuela-web` | Inicio de sesión de administradores | VERIFICADO EN CÓDIGO |
| Base de datos principal | `aquiestoyvenezuela-web` | Almacenamiento de personas reportadas | VERIFICADO EN CÓDIGO |
| Servidor web + Docker | `aquiestoyvenezuela-web` | Servir archivos estáticos en contenedor | VERIFICADO EN CÓDIGO (con ajustes pendientes) |
| API administrativa | `vzlaAPI` | Gestión de archivos, carga masiva, consultas | VERIFICADO EN CÓDIGO |
| Base de datos administrativa | `vzlaAPI` | Almacenamiento administrativo | VERIFICADO EN CÓDIGO |
| Pipeline de scraping | `aevscraping` | Recolectar datos de fuentes web, consolidar | VERIFICADO EN CÓDIGO |
| Limpieza de datos | `aevdata_cleaning` | Notebook de validación y limpieza | PARCIAL EN CÓDIGO |
| Documentación de arquitectura | `infrastructura` | PRD, especificaciones, diagramas | DOCUMENTACIÓN (no es código ejecutable) |
| Backend Django | **Ningún repositorio** | Documentado en `infrastructura` | DECLARADO — sin código |

### 11.4 Mapa de código

| Qué modificar | Dónde buscar (repositorio / ruta) |
|---|---|
| Interfaz de usuario (HTML, CSS, JS) | `aquiestoyvenezuela-web` → `index.html`, `static/` |
| API serverless (endpoints REST) | `aquiestoyvenezuela-web` → `supabase/functions/api/` |
| Esquema de base de datos principal | `aquiestoyvenezuela-web` → `schema.sql` |
| Servidor web y contenedor | `aquiestoyvenezuela-web` → `Dockerfile`, `docker-compose.yml`, `nginx.conf` |
| Scraping de fuentes web | `aevscraping` → `run_daily.py`, `scrapers/`, `Amilkir/`, `chiki/` |
| Limpieza de datos | `aevdata_cleaning` → `analisis_datos/notebooks/` |
| API administrativa | `vzlaAPI` → archivos PHP en la raíz |
| Documentación de arquitectura | `infrastructura` → `*.md` |
| Requisitos de producto | `aquiestoyvenezuela.com` → `PRD` |
| Workflows CI/CD | No existen en repositorios productivos |

### 11.5 Stack técnico

| Capa | Tecnología | Repositorio | Estado |
|---|---|---|---|
| Frontend | HTML5, CSS3, JavaScript vanilla | `aquiestoyvenezuela-web` | VERIFICADO EN CÓDIGO |
| API pública | Edge Functions (Deno/TypeScript) | `aquiestoyvenezuela-web` | VERIFICADO EN CÓDIGO |
| API administrativa | PHP 8.3 + PhpSpreadsheet | `vzlaAPI` | VERIFICADO EN CÓDIGO |
| Base de datos principal | PostgreSQL (servicio administrado) | `aquiestoyvenezuela-web` | VERIFICADO EN CÓDIGO |
| Base de datos administrativa | PostgreSQL (conexión directa) | `vzlaAPI` | VERIFICADO EN CÓDIGO |
| Scraping | Python 3 + Node.js + Playwright | `aevscraping` | VERIFICADO EN CÓDIGO |
| Limpieza de datos | Python (pandas, openpyxl, Jupyter) | `aevdata_cleaning` | VERIFICADO EN CÓDIGO |
| Servidor web | Nginx en contenedor Docker | `aquiestoyvenezuela-web` | VERIFICADO EN CÓDIGO |
| Parseo de archivos | PapaParse (CDN, librería cliente) | `aquiestoyvenezuela-web` | VERIFICADO EN CÓDIGO |
| Orquestación declarada | Docker Swarm | `infrastructura` | DECLARADO |
| Infraestructura como código | Terraform + Ansible | `infrastructura` | DECLARADO |
| CI/CD | GitHub Actions | `infrastructura` | DECLARADO |
| Pruebas automatizadas | — | — | NO ENCONTRADO |
| Monitoreo | — | — | NO ENCONTRADO |

### 11.6 Arquitectura de despliegue

#### Verificada en repositorios

El repositorio `aquiestoyvenezuela-web` contiene una configuración de contenedor Docker con Nginx para servir la SPA. Se detectó que el sitio responde en `aquiestoyvenezuela.com`. La API serverless se configura mediante archivos en `supabase/functions/`. El pipeline de scraping está configurado para ejecución programada.

#### Declarada en documentación de arquitectura

El repositorio `infrastructura` describe: Azure Front Door → Storage Static Website (SPA) + Load Balancer → Docker Swarm (múltiples servicios) → PostgreSQL en VM con motor de búsqueda vectorial. Backups automatizados. Infraestructura como código con Terraform y Ansible. CI/CD con GitHub Actions.

#### Brecha

**El diseño documentado difiere del código encontrado en los repositorios en aspectos fundamentales**: el lenguaje del backend, el modelo de orquestación, la cantidad de sistemas de base de datos, y la presencia de componentes como motor de búsqueda vectorial y caché. La infraestructura Azure declarada no pudo verificarse directamente.

> Los detalles técnicos de hallazgos de seguridad se mantienen fuera de la documentación pública hasta que sean corregidos.

### 11.7 Arquitectura de datos

Se identificaron dos modelos de datos independientes en los repositorios:

**Base de datos principal** (`aquiestoyvenezuela-web`):
- Una tabla principal con 18 columnas para datos de personas
- Índices de búsqueda para nombre, cédula, ubicaciones, estado y fecha
- Índices de trigramas para búsqueda por substrings

**Base de datos administrativa** (`vzlaAPI`):
- Múltiples tablas para gestión de registros, archivos y entidades administrativas

---

## 12. Seguridad y privacidad

### Riesgos identificados (ordenados por severidad)

| ID | Hallazgo | Severidad | Descripción |
|---|---|---|---|
| SEC-01 | Controles insuficientes de acceso a datos | **P0** | Campos que requieren mayor protección son visibles sin restricción suficiente. |
| SEC-02 | Validación incompleta de privilegios administrativos | **P0** | El mecanismo de verificación de permisos no distingue adecuadamente entre niveles de acceso. |
| SEC-03 | Credenciales gestionadas de forma insegura | **P0** | Se encontraron credenciales que no siguen las prácticas recomendadas de gestión de secretos. |
| SEC-04 | Sistemas de datos desconectados sin sincronización garantizada | **P0** | Dos bases de datos independientes sin mecanismo de sincronización verificado. |
| SEC-05 | Sin registro de auditoría de cambios | **P1** | No existe historial de quién modificó qué dato ni cuándo. |
| SEC-06 | Sin moderación de reportes públicos | **P1** | Las publicaciones son inmediatas, sin revisión previa. |
| SEC-07 | Sin límite de velocidad en la API | **P2** | No se encontró mecanismo de control de frecuencia de peticiones. |
| SEC-08 | Sin verificación humana en formularios públicos | **P2** | No se encontró CAPTCHA ni mecanismo equivalente. |
| SEC-09 | Dependencias de CDN sin verificación de integridad | **P2** | Las librerías externas se cargan sin atributos de integridad. |
| SEC-10 | Información de estructura de datos expuesta | **P2** | El esquema de base de datos se incluye en la imagen del contenedor. |
| SEC-11 | Sin eliminación reversible | **P2** | Los registros eliminados no pueden recuperarse. |

### Controles de autenticación y autorización

| Mecanismo | Repositorio | Estado |
|---|---|---|
| Autenticación por email y contraseña | `aquiestoyvenezuela-web` | Configurado en código |
| Control de acceso a endpoints administrativos | `aquiestoyvenezuela-web` | Configurado — requiere refuerzo |
| Autenticación de API administrativa | `vzlaAPI` | Configurado — la gestión de credenciales requiere mejora |

> ⚠️ **Nota de seguridad**: Los detalles técnicos de hallazgos de seguridad se mantienen fuera de la documentación pública hasta que sean corregidos. El detalle completo de cada hallazgo, incluyendo ubicaciones exactas y fragmentos de código, está disponible en los archivos de trabajo de la auditoría (`_audit/`) para el equipo con acceso autorizado.

---

## 13. Contradicciones principales entre documentación y código

| # | Tema | Documentado en `infrastructura` | Encontrado en repositorios |
|---|---|---|---|
| 1 | Backend API | Django (Python) | API serverless (Deno/TypeScript) + API administrativa (PHP) |
| 2 | Orquestación | Docker Swarm multi-nodo | Docker Compose standalone (un servicio) |
| 3 | VM de aplicación | SKU B2s en el PRD | Discord menciona SKU diferente — no verificado |
| 4 | VM de base de datos | SKU B2s en el PRD | Discord menciona SKU diferente — no verificado |
| 5 | PostgreSQL | Versión 15+ en VM privada | Servicio administrado + VM directa — coexistencia no documentada |
| 6 | Motor de búsqueda vectorial | Instalado y en uso | No presente en el esquema del repositorio principal |
| 7 | Caché en memoria | Redis implementado | Sin evidencia de integración en repositorios |
| 8 | Base de datos | Arquitectura unificada | Dos sistemas de base de datos independientes en el código |
| 9 | Base de datos sin IP pública | Declarado en PRD | Discord menciona IP pública — no verificado |
| 10 | Mensajería | Integración vía n8n | Solo enlace para compartir, sin procesamiento de mensajes |
| 11 | CI/CD | GitHub Actions documentado | Sin workflows en repositorios productivos |

---

## 14. Riesgos críticos (ordenados)

| Prioridad | Riesgo | Tipo |
|---|---|---|
| **P0** | Exposición de datos que requieren mayor protección | Seguridad / Privacidad |
| **P0** | Validación insuficiente de privilegios en endpoints administrativos | Seguridad |
| **P0** | Gestión inadecuada de credenciales en repositorios | Seguridad |
| **P0** | Sistemas de datos desconectados sin sincronización garantizada | Arquitectura / Datos |
| **P1** | Sin registro de auditoría de cambios | Datos |
| **P1** | Configuración de servidor web con ajustes pendientes | Infraestructura |
| **P1** | Proceso de importación que puede sobrescribir estados verificados | Datos |
| **P1** | Sin evidencia de respaldos automatizados en repositorios | Infraestructura |
| **P2** | Sin automatización de CI/CD, pruebas ni monitoreo | Operaciones |
| **P2** | Diferencias entre código en repositorios y sitio público | Proceso |

---

## 15. Documentación especializada: ¿por dónde comenzar?

| Perfil | Lectura recomendada |
|---|---|
| **Persona no técnica** | Secciones 4, 7 y 8 de este README |
| **Desarrollador frontend** | Secciones 11.2, 11.4 y [docs/architecture.md](./docs/architecture.md) |
| **Desarrollador backend** | Secciones 11.3, 11.5, 11.7 y [docs/data-flow.md](./docs/data-flow.md) |
| **Infraestructura / DevOps** | Secciones 11.6, 13, 14 y [docs/deployment.md](./docs/deployment.md) |
| **Seguridad** | Sección 12 y [docs/technical-evidence.md](./docs/technical-evidence.md) |
| **Gestión de proyecto** | Secciones 4, 6 y [docs/project-status.md](./docs/project-status.md) |
| **Datos / Calidad** | Secciones 9 y 10 |

---

## 16. Contribuir

### Para desarrolladores

1. Revisá [docs/contributing.md](./docs/contributing.md) para el flujo de contribución.
2. Consultá el [mapa de código](#114-mapa-de-código) para ubicar qué modificar.
3. Probá tus cambios en modo sandbox (abrí `index.html` sin backend).
4. **No incluyas claves, tokens ni datos reales en commits.**
5. Mantené sincronía entre los distintos caminos de ejecución de la aplicación.

### Para reportar problemas de seguridad

No abras un issue público para vulnerabilidades de seguridad. Contactá al equipo por canales privados.

---

## 17. Archivos de esta auditoría

| Archivo | Contenido |
|---|---|
| `README.md` | Este documento — entrada general para todas las audiencias |
| `docs/architecture.md` | Arquitectura detallada, diagramas, decisiones técnicas |
| `docs/data-flow.md` | Flujo de datos completo, fuentes, procesamiento |
| `docs/deployment.md` | Despliegue, infraestructura declarada, entornos |
| `docs/project-status.md` | Estado del proyecto, trabajo pendiente, riesgos |
| `docs/contributing.md` | Guía de contribución, flujo de ramas |
| `docs/technical-evidence.md` | Evidencia técnica, contradicciones, verificación de componentes |

**Archivos de trabajo de la auditoría** (en `Open-Vzla-SOS-Auditoria/_audit/`, acceso restringido al equipo):
- `repositories-inventory.json` / `.md`
- `clone-report.md`
- `github-project-1-summary.md`
- `repository-analysis.md`
- `github-work-status.md`
- `azure-verification.md`
- `evidence-matrix.md`
- `final-review.md`

---

> **Nota sobre la metodología**: Esta auditoría verificó el código y la configuración en los 7 repositorios de la organización. Las afirmaciones sobre infraestructura desplegada se basan en documentación y comunicaciones del equipo, no en inspección directa de recursos. Cada afirmación está clasificada según su nivel de verificación: `VERIFICADO EN CÓDIGO`, `DECLARADO`, `PLANIFICADO`, `NO VERIFICADO` o `CONTRADICCIÓN`. Los hallazgos detallados de seguridad se mantienen fuera de la documentación pública hasta que sean corregidos.
