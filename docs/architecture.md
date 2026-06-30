# Arquitectura Técnica — Aquí Estoy Venezuela

> Documento técnico detallado para desarrolladores, arquitectos y DevOps.
> Los detalles de hallazgos de seguridad se mantienen fuera de la documentación pública hasta que sean corregidos.

## Diagrama de arquitectura verificada en repositorios

```mermaid
flowchart TD
    subgraph PUBLICO["Internet"]
        U[Usuario público]
        A[Administrador]
    end

    subgraph PROD["Servicio público — aquiestoyvenezuela.com"]
        NGINX["Servidor web"]
        SPA["SPA Vanilla JS<br/>index.html + app.js + style.css"]
    end

    subgraph SUPABASE["Servicio administrado"]
        EF["API serverless<br/>Deno + TypeScript"]
        AUTH["Autenticación<br/>email + contraseña"]
        DB1[("Base de datos principal<br/>PostgreSQL")]
        ST["Almacenamiento<br/>archivos")]
    end

    subgraph VZLA["API administrativa"]
        API["API de administración<br/>PHP 8.3 + PhpSpreadsheet"]
        DB2[("Base de datos administrativa<br/>PostgreSQL")]
    end

    subgraph DATOS["Pipeline de Datos"]
        SCRAP["Scraping<br/>Python + Node.js"]
        CLEAN["Limpieza<br/>Python/Jupyter"]
    end

    U --> NGINX --> SPA
    A --> SPA
    SPA -->|consulta| EF
    SPA -->|respaldo| DB1
    SPA --> AUTH
    EF --> DB1
    EF --> AUTH
    SCRAP -->|archivo| API
    SCRAP --> CLEAN
    API --> DB2

    DB1 -.-|Sin sincronización verificada| DB2
```

## Endpoints de la API serverless

| Método | Ruta | Descripción | Requiere autenticación |
|---|---|---|---|
| GET | `/api/stats` | Estadísticas (totales, estados) | No |
| GET | `/api/personas` | Búsqueda con filtros y paginación | No |
| POST | `/api/personas` | Registrar persona desaparecida | No |
| PUT | `/api/personas/:id/status` | Actualizar estado | Sí |
| DELETE | `/api/personas/:id` | Eliminar persona | Sí |
| POST | `/api/import-csv` | Importación masiva | Sí |

## Esquema de base de datos principal (Supabase)

Tabla principal con 18 columnas: identificador único, nombre, documento de identidad, edad, ubicaciones, teléfono de contacto, observaciones, estado (dos valores posibles), información de quién reportó, indicador de minoría de edad, referencia a fotografía, marcas de tiempo de creación y actualización. Índices de búsqueda para nombre, documento, ubicaciones, estado, fecha y rango etario. Índices de trigramas para búsqueda por contenido parcial.

## Tablas de la base de datos administrativa (vzlaAPI)

| Tabla | Propósito |
|---|---|
| Registro de personas | Datos de personas reportadas o encontradas |
| Registro de pacientes | Pacientes en centros de salud |
| Registro de estados | Situación de pacientes |
| Registro de centros | Centros de salud |
| Registro de cargas | Archivos procesados |
| Registro de usuarios | Usuarios del sistema |

## Decisiones técnicas identificadas en el código

| ID | Decisión | Evidencia |
|---|---|---|
| ADR-01 | SPA vanilla JS sin framework | Sin sistema de build, sin `package.json` |
| ADR-02 | Backend serverless administrado | API serverless, autenticación y almacenamiento externos |
| ADR-03 | Múltiples caminos de ejecución | Código con respaldo entre API serverless, acceso directo a datos y modo local |
| ADR-04 | API administrativa en PHP | Código PHP con librería de procesamiento de archivos |
| ADR-05 | Scraping multi-lenguaje | Orquestador Python que invoca scrapers en Python y Node.js |

## Deuda técnica identificada

| Tema | Impacto | Recomendación |
|---|---|---|
| Archivo principal monolítico (~1800 líneas) | Mantenimiento difícil | Modularizar por responsabilidad |
| Lógica duplicada en múltiples caminos | Posible divergencia de comportamiento | Unificar en un solo camino de ejecución |
| Sin pruebas automatizadas | Regresiones no detectadas | Agregar pruebas unitarias mínimas |
| Dos bases de datos independientes | Datos inconsistentes entre sistemas | Unificar o implementar sincronización |
| Sin automatización de despliegue | Proceso manual, propenso a errores | Implementar CI/CD mínimo |
