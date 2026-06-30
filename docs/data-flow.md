# Flujo de Datos — Aquí Estoy Venezuela

> Documento sobre origen, procesamiento y destino de los datos.
> Basado en código y configuración encontrados en los repositorios.

## Diagrama de flujo de datos

```mermaid
flowchart LR
    subgraph FUENTES["Fuentes de datos"]
        F1["Formulario web<br/>público"]
        F2["Importación de archivos<br/>administrador"]
        F3["Scraping<br/>sitios web"]
        F4["Carga de archivos<br/>vía API administrativa"]
    end

    subgraph PROCESO["Procesamiento"]
        P1["API serverless<br/>validación + inserción"]
        P2["Orquestador de scraping<br/>consolidación"]
        P3["Notebook<br/>limpieza de datos"]
        P4["API administrativa<br/>procesamiento de archivos"]
    end

    subgraph ALMACEN["Almacenamiento"]
        S1[("Base de datos<br/>principal")]
        S2[("Base de datos<br/>administrativa")]
    end

    subgraph CONSUMO["Consumo"]
        C1["SPA Vanilla JS<br/>búsqueda pública"]
        C2["Panel de administración<br/>gestión de estados"]
    end

    F1 --> P1 --> S1
    F2 --> P1 --> S1
    F3 --> P2 -->|archivo| F4
    F4 --> P4 --> S2
    F3 --> P3

    S1 --> C1
    S1 --> C2

    S1 -.-|Sin sincronización verificada| S2
```

## Fuentes detalladas

### Scraping — verificado en `aevscraping`

| Fuente web | Tecnología | Estado en código |
|---|---|---|
| Fuente 1 (API REST) | Python | Verificado |
| Fuente 2 (renderizado streaming) | Node.js | Verificado |
| Fuente 3 (API REST administrada) | Python | Verificado |
| Fuente 4 (navegador automatizado) | Python + Playwright | Verificado |
| Fuente 5 (SSR + mapa del sitio) | Python | Verificado |

El orquestador ejecuta cada scraper en orden, consolida los resultados en un archivo unificado, genera una exportación y la envía a un endpoint.

### Esquema unificado del scraping

16 campos estandarizados que incluyen: identificador, nombre, documento, edad, ubicaciones, contacto, observaciones, estado, información de quién reportó, referencia a fotografía, marcas de tiempo, indicador de minoría de edad y trazabilidad de fuente.

## Brechas en el flujo de datos

1. **Los sistemas de almacenamiento no están conectados**: no se encontró mecanismo de sincronización entre la base de datos principal y la administrativa.
2. **La limpieza de datos no está automatizada**: el notebook de validación se ejecuta manualmente y la exportación final está pendiente.
3. **No hay captura de cambios incrementales**: el scraping genera capturas completas, no incrementos.
4. **Sin trazabilidad de origen en todos los registros**: no se identifica la procedencia de cada registro en todos los sistemas.
