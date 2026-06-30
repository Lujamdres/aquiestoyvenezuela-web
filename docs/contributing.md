# Guía de Contribución — Aquí Estoy Venezuela

## Flujo de ramas

- `main`: rama principal. Solo acepta PRs revisadas.
- `develop`: rama de integración para características en desarrollo.
- `feat/*`: ramas de nuevas funcionalidades.
- `fix/*`: ramas de corrección.

## Antes de contribuir

1. Revisá el [mapa de código](../README.md#114-mapa-de-código) para ubicar qué modificar.
2. Leé [docs/architecture.md](./architecture.md) para entender la arquitectura.
3. Probá tus cambios en modo sandbox: abrí `index.html` en tu navegador (funciona sin backend).

## Para cambios de frontend

- Revisá juntos `index.html`, `static/css/style.css` y `static/js/app.js`.
- Los selectores del JavaScript referencian IDs y clases del HTML.
- Probá los tres modos de ejecución: API serverless, acceso directo y sandbox.
- Mantené la sincronía entre los distintos caminos de ejecución.

## Para cambios de API serverless

- Revisá el código en `supabase/functions/api/`.
- Mantené sincronía con el camino de acceso directo en `app.js`.
- Probá con un proyecto de prueba del servicio administrado.

## Para cambios de scraping

- Revisá `aevscraping/run_daily.py` y los scrapers individuales.
- Cada scraper tiene su propio README con documentación detallada.
- El esquema unificado de 16 campos es el contrato entre scrapers.

## No incluir en commits

- ❌ Claves, tokens, contraseñas
- ❌ Archivos de variables de entorno
- ❌ Archivos de configuración con valores reales (usar el archivo de ejemplo como plantilla)
- ❌ Datos reales de personas
- ❌ Archivos de datos (`.xlsx`, `.csv`) con información personal

## Reportar problemas de seguridad

No abras un issue público. Contactá al equipo por canales privados.
