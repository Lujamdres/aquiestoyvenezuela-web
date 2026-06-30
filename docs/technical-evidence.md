# Evidencia Técnica — Verificación de Componentes

> Documento de respaldo con la verificación de cada componente del ecosistema.
> Los hallazgos detallados de seguridad se mantienen fuera de la documentación pública hasta que sean corregidos.

## Verificación de componentes

| Componente | En repositorios | Desplegado | Evidencia |
|---|---|---|---|
| Frontend SPA | ✅ Verificado | Responde en sitio público | Archivos HTML, CSS, JS en `aquiestoyvenezuela-web` |
| API serverless | ✅ Verificado | No verificado directamente | Código TypeScript en `supabase/functions/api/` |
| Autenticación | ✅ Verificado (config) | No verificado directamente | Integración documentada en `app.js` |
| Base de datos principal | ✅ Verificado (esquema) | No verificado directamente | `schema.sql` en `aquiestoyvenezuela-web` |
| Almacenamiento de archivos | ✅ Verificado (config) | No verificado directamente | Configuración en `schema.sql` |
| Contenedor + servidor web | ✅ Verificado | No verificado (requiere ajustes) | `Dockerfile`, `docker-compose.yml`, configuración de servidor |
| API administrativa | ✅ Verificado | No verificado directamente | Código PHP en `vzlaAPI/` |
| Pipeline de scraping | ✅ Verificado | Programado (Windows) | `run_daily.py`, script de planificación |
| Limpieza de datos | ✅ Verificado (notebook) | Manual | Notebooks en `aevdata_cleaning` |
| Automatización CI/CD | ❌ No encontrado | ❌ No encontrado | Sin workflows en repositorios productivos |
| Pruebas automatizadas | ❌ No encontrado | ❌ No encontrado | Sin archivos de prueba |
| Respaldos | ❌ Sin scripts | No verificado | Sin scripts de respaldo en repositorios |
| Monitoreo | ❌ No encontrado | ❌ No encontrado | Sin verificación de salud ni registro de actividad |

## Contradicciones documentadas entre `infrastructura` y código

| # | Tema | Documentado | Código |
|---|---|---|---|
| 1 | Backend | Django (Python) | API serverless (TypeScript) + PHP |
| 2 | Orquestación | Docker Swarm multi-nodo | Docker Compose standalone |
| 3 | VM de aplicación | SKU B2s | Discord: SKU diferente — no verificado |
| 4 | VM de base de datos | SKU B2s | Discord: SKU diferente — no verificado |
| 5 | PostgreSQL | v15+ en VM privada | Servicio administrado + VM directa |
| 6 | Motor de búsqueda vectorial | Instalado | No presente en esquema del repositorio |
| 7 | Caché | Redis implementado | Sin evidencia en repositorios |
| 8 | Mensajería | Integrada vía n8n | Solo enlace para compartir |
| 9 | CI/CD | Documentado | Sin implementación en repositorios |
| 10 | Base de datos | Unificada | Dos sistemas independientes en código |

## Componentes Azure — verificación

| Componente | Estado | Nota |
|---|---|---|
| Azure Front Door | DECLARADO | Documentado. No verificado. |
| Azure Load Balancer | DECLARADO | Documentado. No verificado. |
| Storage Static Website | DECLARADO | Documentado. No verificado. |
| Blob Storage | DECLARADO | Documentado. No verificado. |
| Key Vault | DECLARADO | Documentado. No verificado. |
| Log Analytics | DECLARADO | Documentado. No verificado. |
| Container Registry | DECLARADO | Documentado. No verificado. |
| WAF | PLANIFICADO | Documentado como "futuro". |
| Docker Swarm | DECLARADO | Documentado. Código usa Compose standalone. |
| Redis | DECLARADO | Documentado. Sin evidencia en repositorios. |
| Respaldos automatizados | DECLARADO | Documentado. Sin scripts en repositorios. |

✅ = Verificado en repositorios &nbsp; ❌ = No encontrado
