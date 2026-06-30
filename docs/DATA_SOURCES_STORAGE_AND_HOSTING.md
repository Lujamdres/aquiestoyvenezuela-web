> ⚠️ **Documento de la versión anterior (vanilla JS).** El frontend se migró a **React + Vite + TypeScript** (rama `develop`). Para la arquitectura vigente ver [../README.md](../README.md) y [architecture.md](./architecture.md). Este archivo se conserva como referencia histórica.

# Fuentes de datos, almacenamiento y alojamiento

> Origen, recorrido, almacenamiento, exposición y hosting del dato.
> Los detalles técnicos que podrían facilitar abuso o exposición del sistema se mantienen fuera de la documentación pública hasta que los hallazgos hayan sido corregidos.

## Audiencia

Datos, backend, infraestructura, seguridad y operación.

## Qué responde este documento

De dónde vienen los datos, cómo se almacenan, qué se expone y qué no está verificado.

## Estado y fecha de revisión

- Fecha: 2026-06-29.
- Rama: `docs/audit-and-current-architecture`.
- Referencia local: `8d7dfcb442772099958efc8578db124a7b3a7bff`.
- Estado: revisión documental Codex; no confirma despliegue productivo ni sustituye validación humana.

> Documento detallado sobre el origen, flujo, almacenamiento y despliegue de los datos en Aquí Estoy Venezuela.

---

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

## Índice

- [Mapa general de datos](#mapa-general-de-datos)
- [Fuentes de datos](#fuentes-de-datos)
  - [1. Formulario público de registro](#1-formulario-público-de-registro)
  - [2. Importación de archivos](#2-importación-de-archivos)
  - [3. Datos de demostración](#3-datos-de-demostración)
- [Almacenamiento de datos](#almacenamiento-de-datos)
  - [Base de datos PostgreSQL](#base-de-datos-postgresql)
  - [Almacenamiento de archivos](#almacenamiento-de-archivos)
  - [Almacenamiento local del navegador](#almacenamiento-local-del-navegador)
- [Alojamiento e infraestructura](#alojamiento-e-infraestructura)
  - [Backend como servicio](#backend-como-servicio)
  - [Servidor web y frontend](#servidor-web-y-frontend)
  - [Dominio y seguridad en tránsito](#dominio-y-seguridad-en-tránsito)
- [Flujo completo del dato](#flujo-completo-del-dato)
- [Políticas de respaldo, retención y eliminación](#políticas-de-respaldo-retención-y-eliminación)
- [Calidad de datos](#calidad-de-datos)
- [Brechas y riesgos identificados](#brechas-y-riesgos-identificados)

---

## Mapa general de datos

```mermaid
flowchart LR
    subgraph "Fuentes de origen"
        FORM[Formulario público]
        CSV[Archivo de importación]
        SEED[Datos demo / en código]
    end

    subgraph "Procesamiento en navegador"
        APP[app.js]
        PP[Parser de archivos]
        VAL[Validaciones]
    end

    subgraph "Capa de backend"
        API[API serverless]
        SB_CLIENT[Cliente de datos]
    end

    subgraph "Almacenamiento persistente"
        DB[(Base de datos)]
        ST_BUCKET[Almacenamiento de archivos]
        LS[(Almacenamiento local)]
    end

    subgraph "Consumo / salida"
        WEB[Frontend SPA]
        EXP[Exportación]
        WA[WhatsApp - enlace]
        RS[Redes sociales]
    end

    FORM --> APP
    CSV --> PP --> APP
    SEED --> APP

    APP --> VAL
    VAL --> API
    VAL --> SB_CLIENT

    API --> DB
    API --> ST_BUCKET
    SB_CLIENT --> DB

    DB --> WEB
    ST_BUCKET --> WEB
    LS --> WEB

    WEB --> EXP
    WEB --> WA
    WEB --> RS

    style LS fill:#ddd,stroke:#999
    style SEED fill:#ddd,stroke:#999
    style WA fill:#ddd,stroke:#999,stroke-dasharray: 5 5
    style EXP fill:#fdd,stroke:#999,stroke-dasharray: 5 5
```

---

## Fuentes de datos

### 1. Formulario público de registro

| Propiedad | Valor |
|-----------|-------|
| **Canal** | Web (navegador del usuario) |
| **Formato** | JSON vía API REST |
| **Responsable** | Usuario público (sin registro) |
| **Validación** | Campos obligatorios en frontend; verificación de duplicado por documento de identidad |
| **Estado** | **Implementado** |

**Flujo**:

```
Usuario completa formulario
  → app.js valida campos obligatorios
  → app.js consulta si el documento de identidad ya existe
  → Si no existe duplicado → envía el registro
  → API serverless o acceso directo inserta con estado inicial
  → Confirmación al usuario
```

**Datos recolectados**:

| Campo | Tipo | Obligatorio | Origen |
|-------|------|:-----------:|--------|
| nombre | text | Sí | Input del usuario |
| documento de identidad | text | Sí | Input del usuario |
| edad | integer | No | Input del usuario |
| teléfono de contacto | text | No | Input del usuario |
| última ubicación | text | No | Input del usuario |
| observaciones | text | No | Input del usuario |
| indicador de minoría de edad | boolean | Sí (default false) | Marcado manual o por edad |

---

### 2. Importación de archivos

| Propiedad | Valor |
|-----------|-------|
| **Canal** | Panel administrativo de la web |
| **Formato** | Archivo procesado en el navegador |
| **Responsable** | Administrador autenticado |
| **Validación** | Cada fila debe tener nombre y documento de identidad; detección de columnas por nombre; marca menores por edad |
| **Estado** | **Implementado** |

**Identificación de columnas**:

El frontend identifica columnas buscando coincidencias en los nombres de los encabezados del archivo. Este mecanismo es propenso a asignaciones incorrectas cuando palabras cortas aparecen como substrings dentro de nombres de columna más largos.

**Flujo**:

```
Admin autenticado selecciona archivo
  → Parser (CDN) lee el archivo en el navegador
  → Para cada fila:
      → Identifica columnas por nombre
      → Omite si falta nombre o documento
      → Si edad indica minoría → marca indicador
      → Acumula en array de registros válidos
  → Si hay registros válidos:
      → Envía a API serverless o acceso directo (actualiza si existe documento, inserta si no)
  → Muestra resumen
```

**Diferencia clave**: La importación de archivos **actualiza registros existentes** (si el documento ya existe), mientras que el formulario público rechaza duplicados.

---

### 3. Datos de demostración

| Origen | Ubicación | Contenido | Formato |
|--------|-----------|-----------|---------|
| Esquema SQL | Al final del archivo de esquema | 4 personas ficticias | SQL INSERT |
| Código frontend | Modo sandbox | 5 personas ficticias | Array de objetos JS |

Los datos de demostración usan documentos de identidad y nombres claramente ficticios para permitir pruebas sin datos reales. Los datos del sandbox se almacenan en el navegador.

---

## Almacenamiento de datos

### Base de datos PostgreSQL

| Propiedad | Valor |
|-----------|-------|
| **Tecnología** | PostgreSQL (proveído por servicio administrado) |
| **Tabla principal** | `public.personas` |
| **Extensiones** | Búsqueda por trigramas |
| **Backups** | No verificados |

**Columnas** (tabla principal):

| Columna | Tipo | Restricciones |
|---------|------|-------------|
| id | bigint | Clave primaria, autoincremental |
| nombre | text | Obligatorio |
| documento de identidad | text | Obligatorio, único |
| edad | integer | |
| última ubicación | text | |
| teléfono de contacto | text | |
| observaciones | text | |
| estado | text | Obligatorio, con valores predefinidos |
| ubicación de localización | text | |
| reportado por | text | |
| documento de quien reportó | text | |
| indicador de minoría de edad | boolean | Obligatorio, default false |
| referencia a fotografía | text | |
| fecha de registro | timestamptz | Obligatorio, default now() |
| fecha de actualización | timestamptz | Obligatorio, default now() |

**Total de columnas**: 16

**Consumo estimado**:
- Cada fila ocupa ~200-500 bytes dependiendo de la longitud de los campos de texto
- 10,000 registros ≈ 2-5 MB de datos
- 100,000 registros ≈ 20-50 MB

### Almacenamiento de archivos

| Propiedad | Valor |
|-----------|-------|
| **Política** | Permisos demasiado amplios (lectura y escritura públicas) |
| **Configuración** | Definido en el esquema SQL |
| **Interfaz de carga** | **No implementada** |
| **Estado** | Configurado pero sin funcionalidad de uso |

> **Riesgo**: Los permisos actuales permiten que cualquier persona pueda leer y escribir archivos sin autenticación. Ver sección de seguridad en el informe principal.

### Almacenamiento local del navegador

| Almacenamiento | Contenido | Persistencia | Uso |
|---------------|-----------|:------------:|:---:|
| localStorage | Datos demo | Hasta que se limpie manualmente | Modo sandbox |
| localStorage | Sesión admin demo | Hasta que se limpie manualmente | Modo sandbox |
| sessionStorage | Flag de redirección admin | Se elimina al leerlo | Redirección administrativa |
| Cookies | Tokens de sesión | Hasta expiración | Modo real |

---

## Alojamiento e infraestructura

### Backend como servicio

El proveedor de backend ofrece los siguientes servicios como plataforma administrada:

| Servicio | Rol en el sistema | ¿Verificado? |
|----------|-------------------|:------------:|
| **Base de datos** | Almacenamiento principal | No |
| **API serverless** | Endpoints REST | No |
| **Autenticación** | Login de administradores | No |
| **Almacenamiento** | Archivos | No |

**Nota**: No se pudo verificar si existe un proyecto activo para este sistema. El código está configurado para usar uno, pero no hay evidencia de que esté operativo.

### Servidor web y frontend

| Componente | Tecnología | Propósito | Estado |
|-----------|-----------|-----------|:------:|
| Contenedor | Docker (imagen de servidor web ligero) | Servir el frontend | **Configurado** |
| Servidor web | Servidor HTTP | Servir archivos estáticos, proxy, seguridad en tránsito | **Configurado** |
| Orquestación | docker-compose.yml | Definición del servicio web | **Configurado** |

**Problema conocido**: La configuración incluye una referencia a un servicio de proxy que no está definido en la orquestación del contenedor. Esto significa que esa ruta no es funcional desde el contenedor. La comunicación con la API serverless se realiza directamente desde el frontend.

### Dominio y seguridad en tránsito

| Propiedad | Valor |
|-----------|-------|
| **Dominio** | aquiestoyvenezuela.com, www.aquiestoyvenezuela.com |
| **Certificados** | Let's Encrypt (configurado) |
| **Redirección** | HTTP → HTTPS forzada |
| **Estado** | **No verificado** — no se pudo confirmar operación |

La configuración incluye:
- Redirección de HTTP a HTTPS
- Cabeceras de seguridad (HSTS, protección de tipo de contenido, prevención de clickjacking, política de referencia)
- Soporte para SPA (fallback a index.html)
- Proxy para ruta de API (no funcional por falta de servicio destino en la orquestación)

Los detalles completos de configuración del servidor web se mantienen en la documentación interna.

---

## Flujo completo del dato

### De origen a pantalla

```mermaid
sequenceDiagram
    participant U as Usuario/Admin
    participant F as Frontend (app.js)
    participant EF as API serverless
    participant DB as Base de datos
    participant ST as Almacenamiento

    Note over F: INGRESO DE DATOS

    U->>F: Reporta persona (formulario)
    F->>F: Valida campos obligatorios
    F->>EF: Envía registro
    EF->>DB: Inserta con estado inicial
    DB-->>EF: OK
    EF-->>F: 201 Created
    F-->>U: Confirmación

    Note over F: CONSULTA DE DATOS

    U->>F: Busca persona
    F->>EF: GET con parámetros de búsqueda
    EF->>DB: SELECT con filtros
    DB-->>EF: Resultados paginados
    EF-->>F: JSON
    F->>F: Renderiza tarjetas
    F-->>U: Muestra resultados

    Note over F: ACTUALIZACIÓN DE DATOS

    U->>F: Admin cambia estado
    F->>EF: PUT con nuevo estado
    EF->>DB: UPDATE estado y campos relacionados
    DB-->>EF: OK
    EF-->>F: 200 OK
    F->>F: Refresca vista y stats
    F-->>U: "Estado actualizado"

    Note over F: IMPORTACIÓN MASIVA

    U->>F: Admin carga archivo
    F->>F: Parser lee archivo
    F->>EF: Envía datos masivos
    EF->>DB: UPSERT por documento
    DB-->>EF: Resumen
    EF-->>F: Resultado
    F-->>U: "N registros importados"
```

---

## Políticas de respaldo, retención y eliminación

### Respaldo (backup)

| Aspecto | Estado |
|---------|:------:|
| Backup automático de base de datos | **No encontrado** |
| Script de backup | **No existe** |
| Herramienta configurada | **No existe** |
| Esquema como backup de estructura | Sí — permite recrear la estructura pero no los datos |

El proveedor de backend ofrece backups automáticos del proyecto (recuperación a un punto en el tiempo) pero:
- No se pudo verificar que el proyecto exista
- No se pudo verificar que los backups estén habilitados
- No hay documentación en el repositorio sobre la configuración de backups

### Retención

| Aspecto | Estado |
|---------|:------:|
| Política de retención documentada | **No existe** |
| Archivado automático de casos resueltos | **No existe** |
| Límite de tiempo para mantener registros | **No existe** |
| Mecanismo de cierre de casos | **No existe** |

Los registros permanecen en la base de datos indefinidamente hasta que un administrador los elimine manualmente.

### Eliminación

| Aspecto | Estado | Riesgo |
|---------|:------:|:------:|
| Eliminación física | **Sí** — la operación borra permanentemente | **Alto** |
| Borrado lógico | **No existe** | Un error elimina datos irrecoverables |
| Confirmación de eliminación | Diálogo del navegador | Fácil de omitir accidentalmente |
| Auditoría de eliminación | **No existe** | No queda registro de qué se eliminó ni quién lo hizo |
| Recuperación post-eliminación | **No existe** | Datos perdidos permanentemente |

---

## Calidad de datos

> Centralizar información no garantiza que cada dato sea correcto. La auditoría encontró múltiples problemas de calidad que afectan la confiabilidad del sistema.

### Problemas identificados

| ID | Patrón | Evidencia anonimizada | Origen probable | Impacto | Severidad |
|----|--------|----------------------|-----------------|:-------:|:---------:|
| DAT-Q1 | Documentos de identidad vacíos en pantalla | Cards con campo de documento sin valor | Columna no identificada o celda vacía | Usuario no puede verificar identidad | Crítica |
| DAT-Q2 | Números de documento en campo nombre | "NOMBRE APELLIDO 5.114.187" | Archivo fuente con campos concatenados | Búsqueda por nombre falla | Crítica |
| DAT-Q3 | Edades en campo de ubicación | "39 años", "45 AÑOS - TANAGUARENAS" | Admin ingresó datos compuestos en formulario de estado | Información de localización inservible | Alta |
| DAT-Q4 | Prefijos numéricos en ubicaciones | "22_LA GUAIRA" | Datos de archivo sin limpiar | Búsqueda por ubicación devuelve ruido | Alta |
| DAT-Q5 | Formato anómalo en observaciones | Comillas literales escapadas incorrectamente | Archivo con formato anómalo | Dato técnicamente incorrecto | Baja |
| DAT-Q6 | Documentos duplicados por formato | Distintas representaciones del mismo documento | Un método de ingreso normaliza; otro no | Misma persona con dos registros | Alta |
| DAT-Q7 | Importación destructiva | Persona en estado verificado vuelve al estado inicial | Importación fuerza un estado fijo | Pérdida irreversible de datos de localización | Crítica |
| DAT-Q8 | Estadísticas inconsistentes | Total ≠ suma de estados | Posible mezcla entre entornos o versiones de código diferentes | Desconfianza en los números | Alta |

### Análisis del mecanismo de identificación de columnas

El importador identifica columnas por coincidencia de partes de palabras en los encabezados. Este enfoque es inherentemente frágil: palabras cortas que se buscan como parte del nombre de una columna pueden aparecer como substrings dentro de palabras más largas en los encabezados reales del archivo. Esto provoca que columnas de ubicación u observaciones sean interpretadas incorrectamente como documentos de identidad, explicando los campos vacíos e intercambiados observados.

### Columnas no identificadas

El importador no identifica todas las columnas disponibles en la base de datos. Si el archivo contiene columnas para teléfono, estado, ubicación de localización o datos de quién reportó, esa información se pierde sin notificar al administrador.

### Validaciones existentes y faltantes

| Validación | Existe | Dónde |
|-----------|:------:|-------|
| Campos obligatorios (nombre y documento) | Sí | Frontend y API serverless |
| Detección de menores por edad | Sí (solo cliente) | Frontend |
| Normalización de documento de identidad | Parcial | Formulario sí; importación no |
| Validación de contenido de campos | No | — |
| Reporte de filas rechazadas | No | Solo cuenta total, no detalle |
| Trazabilidad de origen | No | Sin campo de origen en esquema |
| Prevención de sobrescritura de estados | No | La importación sobrescribe todo |
| Detección de campos intercambiados | No | — |

### Recomendaciones de calidad de datos

1. Normalizar documentos de identidad en todas las vías de ingreso (formulario e importación)
2. Cambiar identificación de columnas a coincidencia exacta
3. Agregar trazabilidad de origen a la tabla
4. Reportar filas rechazadas con motivo al administrador
5. No sobrescribir estados verificados durante importación
6. Validar contenido de campos (ej: una ubicación no debería contener "años")
7. Agregar métricas de completitud, validez, unicidad y consistencia

---

## Brechas y riesgos identificados

| ID | Brecha | Impacto | Prioridad |
|----|--------|:-------:|:---------:|
| DAT-01 | **Sin política de backup documentada** — el proveedor puede tener recuperación pero no se verificó | No se puede garantizar recuperación de datos | **P1** |
| DAT-02 | **Eliminación sin recuperación** | No hay borrado lógico ni papelera de reciclaje | **P1** |
| DAT-03 | **Almacenamiento de archivos con permisos demasiado amplios** | Cualquier persona puede leer y escribir archivos | **P1** |
| DAT-04 | **Identificación de columnas propensa a error** | Campos intercambiados por coincidencias accidentales | **P1** |
| DAT-05 | **Importación fuerza un estado fijo** | Sobrescribe personas localizadas | **P0** |
| DAT-06 | **Sin límite de tamaño en importación** | Un archivo muy grande puede congelar el navegador | P2 |
| DAT-07 | **Sin política de retención** | No hay reglas sobre cuándo archivar o eliminar datos antiguos | P3 |
| DAT-08 | **Documentos no normalizados en importación** | Duplicados por diferencias de formato | **P1** |
| DAT-09 | **Sin trazabilidad de origen** | No se sabe si un registro vino del formulario, importación o manual | P2 |
