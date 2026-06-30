# Estado del Proyecto — Aquí Estoy Venezuela

**Fecha**: 2026-06-30
**Alcance**: Código y configuración en repositorios de GitHub. Infraestructura Azure no verificada.

## Resumen

| Indicador | Valor |
|---|---|
| Repositorios en la organización | 7 |
| Repositorios con código productivo | 3 (`aquiestoyvenezuela-web`, `vzlaAPI`, `aevscraping`) |
| PRs abiertas | 9 |
| Issues abiertas | 15 |
| Contribuidores activos (última semana) | 6+ |
| Sitio público respondiendo | Sí — no se verificó correspondencia con commit específico |
| CI/CD automatizado | No encontrado en repositorios productivos |
| Pruebas automatizadas | No encontradas |
| Respaldos verificados en repositorios | No encontrados |
| GitHub Project #1 | NO VERIFICADO (falta permiso `read:project`) |

## Arquitectura: documentado vs encontrado en código

| Componente | Documentado en `infrastructura` | Encontrado en repositorios |
|---|---|---|
| Backend API | Django + Gunicorn | API serverless (Deno/TypeScript) + API administrativa (PHP) |
| Orquestación | Docker Swarm multi-nodo | Docker Compose standalone |
| Base de datos | PostgreSQL en VM privada | Servicio administrado + conexión directa (dos sistemas) |
| Motor de búsqueda vectorial | Instalado | No presente en esquema del repositorio principal |
| Caché en memoria | Redis | Sin evidencia en repositorios |
| Automatización CI/CD | GitHub Actions | Sin workflows en repositorios productivos |
| Respaldos | Automatizados cada 12h | Sin scripts en repositorios |
| Mensajería | Integrada vía n8n | Solo enlace para compartir |

## Riesgos ordenados por prioridad

1. **P0**: Controles insuficientes de acceso a datos
2. **P0**: Validación incompleta de privilegios administrativos
3. **P0**: Credenciales gestionadas de forma insegura
4. **P0**: Sistemas de datos desconectados sin sincronización garantizada
5. **P1**: Sin registro de auditoría de cambios
6. **P1**: Configuración de servidor web con ajustes pendientes
7. **P1**: Proceso de importación que puede sobrescribir estados verificados
8. **P1**: Sin evidencia de respaldos automatizados
9. **P2**: Sin automatización de CI/CD, pruebas ni monitoreo
10. **P2**: Diferencias entre código en repositorios y sitio público

## Recomendaciones a corto plazo

1. **Reforzar controles de acceso a datos**: implementar vistas filtradas que excluyan información que requiere mayor protección.
2. **Reforzar validación de privilegios**: distinguir adecuadamente entre niveles de acceso en endpoints administrativos.
3. **Corregir gestión de credenciales**: eliminar credenciales fijas del código, migrar a variables de entorno o servicio de secretos.
4. **Corregir configuración de servidor web**: ajustar para operación correcta con HTTPS o documentar el procedimiento alternativo.
5. **Documentar o unificar sistemas de datos**: decidir explícitamente si mantener dos sistemas independientes o consolidar.
