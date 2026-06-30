# Despliegue — Aquí Estoy Venezuela

> Información verificada en repositorios. La infraestructura Azure declarada no pudo verificarse directamente.

## Entornos

| Entorno | URL | Estado |
|---|---|---|
| Sitio público | `https://aquiestoyvenezuela.com` | Responde — no se verificó correspondencia con commit específico |
| Desarrollo local | `index.html` (modo sandbox) | Funcional sin backend |
| Staging | No documentado | — |

## Configuración de despliegue verificada en repositorios

### Contenedor

El repositorio `aquiestoyvenezuela-web` contiene:
- Definición de imagen Docker basada en servidor web ligero
- Archivos estáticos (HTML, CSS, JavaScript)
- Archivo de orquestación para un servicio
- Configuración de servidor web con soporte declarado para HTTPS

### API serverless

La API se configura mediante archivos en `supabase/functions/`. El despliegue se realiza con herramientas de línea de comandos del proveedor.

### Pipeline de scraping

Configurado para ejecución programada diaria en entorno Windows. En Linux se ejecuta manualmente.

### API administrativa

Código PHP que requiere un servidor web con PHP 8.3 y conexión a PostgreSQL. Sin configuración de despliegue documentada en el repositorio.

## Despliegue declarado (repositorio infrastructura)

El documento de arquitectura describe un flujo con:
1. Validación de código y pruebas automatizadas
2. Construcción de imagen de contenedor
3. Aprovisionamiento de infraestructura
4. Despliegue del servicio

**Estado**: No se encontraron implementaciones de estos pasos en los repositorios productivos.

## Variables de configuración

| Variable | Archivo | Obligatoria |
|---|---|---|
| URL del servicio de datos | `static/js/config.js` | Sí (para entorno productivo) |
| Clave de acceso público | `static/js/config.js` | Sí (para entorno productivo) |
| Número de contacto para compartir | `static/js/config.js` | No |

El archivo de configuración con valores reales está excluido del control de versiones. Existe un archivo de ejemplo como plantilla.

## Limitaciones identificadas

- Sin automatización de CI/CD en repositorios productivos
- Sin verificación de salud del servicio documentada
- Sin procedimiento de reversión documentado
- Sin entornos de pre-producción
- Configuración de servidor web requiere ajustes para operación con HTTPS
- El despliegue de la API serverless es independiente del frontend
- Sin scripts de respaldo verificados en repositorios
