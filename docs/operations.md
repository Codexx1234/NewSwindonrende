# Operación de NewSwindon

## Principios de producción

NewSwindon sirve las landings públicas con Astro SSR y mantiene React/tRPC/Express para el panel y la API. Las rutas públicas soportadas en esta fase son `/` y `/empresas`; no se añade ni se reactiva funcionalidad de blog o reservas. El proceso debe iniciar con migraciones y seed exitosos: si la base no está disponible o una migración falla en producción, el proceso termina para que Render lo reinicie en lugar de servir una aplicación parcialmente preparada.

## Variables y secretos

Los valores secretos se configuran en Render como variables de entorno `sync:false`; no se escriben en el repositorio, en el bundle del navegador ni en logs. `GOOGLE_ALLOWED_EMAILS` debe conservar únicamente `gabinicogomez@gmail.com`. `GOOGLE_REDIRECT_URI` debe coincidir exactamente con la URI autorizada en Google Cloud.

| Variable              | Uso                                                   | Comportamiento si falta                                                    |
| --------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------- |
| `SENTRY_DSN`          | Errores y trazas del servidor                         | Sentry desactivado                                                         |
| `VITE_SENTRY_DSN`     | Errores del navegador; se inyecta durante build       | Sentry cliente desactivado                                                 |
| `REDIS_URL`           | Cache de settings y blacklist distribuida de sesiones | Fallback seguro; logout queda revocado sólo en memoria del proceso         |
| `DATA_ENCRYPTION_KEY` | AES-256-GCM para campos sensibles nuevos/editados     | Se conservan filas en claro legacy; no se fuerza una migración destructiva |
| `RESEND_API_KEY`      | Entrega de emails del formulario                      | Se guarda el contacto y se omite la entrega                                |

`DATA_ENCRYPTION_KEY` debe ser una clave aleatoria de exactamente 32 bytes codificada como 64 caracteres hexadecimales o 43 caracteres base64url. No debe reutilizarse `JWT_SECRET`. La rotación de esta clave requiere un job de re-encriptado versionado, con copia de seguridad y ventana de recuperación; cambiarla sin ese procedimiento hará ilegibles los envelopes antiguos.

`INITIAL_ADMIN_PASSWORD` sólo se aplica cuando la tabla `users` está vacía. Si la contraseña local del administrador se pierde o no coincide con los secretos, usar `ADMIN_PASSWORD_RESET` temporalmente: configurarlo en Render, desplegar o reiniciar, confirmar login con `INITIAL_ADMIN_EMAIL`, y eliminarlo de inmediato para evitar que futuros reinicios vuelvan a cambiar la contraseña.

En Neon, `DATABASE_URL` debe usar la conexión pooled para el tráfico normal de la aplicación y `DATABASE_URL_UNPOOLED` la conexión directa para migraciones. `JWT_SECRET` debe ser un secreto estable; rotarlo invalida sesiones y obliga a volver a iniciar sesión.

## Health y observabilidad

Render utiliza `GET /health`. Una respuesta `200` confirma una consulta `SELECT 1` exitosa y expone sólo `status`, `database`, `cache.configured`, `cache.ready` y uptime. Redis es opcional y no hace fallar readiness. Una respuesta `503` indica que la base no está disponible. Para una operación gratuita razonable, el servicio web puede seguir en Render free, pero la base debe vivir fuera de Render Postgres free, preferentemente en Neon Postgres o en una base Render paga. Render Postgres free vence a los 30 días y no tiene backups, por lo que no sirve para datos reales. Los logs Pino son JSON, incluyen request ID y duración, y redaccionan cookies, tokens, secretos, contraseñas y parámetros SQL potencialmente sensibles.

El navegador envía de forma anónima CLS, FCP, INP, LCP y TTFB a `/api/performance/vitals`; no se envían cookies, email, nombre ni contenido de formularios. El panel administrativo muestra p75/p95, rating y tendencia. Para Sentry, usar una tasa de trazas conservadora y revisar retención antes de habilitarlo.

## Caching y rendimiento

Los assets versionados de Vite se sirven con cache inmutable. Uploads locales tienen `ETag` y cache de siete días; al cambiar de infraestructura debe migrarse la persistencia de uploads a un almacenamiento duradero/CDN, porque el filesystem de un servicio web no es una política de backup. Express negocia Brotli (`br`) y gzip para respuestas suficientemente grandes. Redis cachea settings durante 60 segundos y la aplicación continúa sin Redis.

Los límites de Lighthouse son preventivos y comienzan en modo warning: performance 0.45, accessibility 0.80, best practices 0.80, SEO 0.85, scripts hasta 900 KB y respuesta total hasta 2.5 MB. Deben endurecerse después de medir producción, sin convertir el tamaño histórico del bundle en una excusa para ignorar regresiones nuevas.

## Migraciones

El comando canónico es:

```bash
pnpm db:migrate
```

Es idempotente y Render lo ejecuta como `preDeployCommand` antes de mover tráfico a una nueva versión. CI ejecuta `pnpm db:migrate:check` contra el PostgreSQL de servicio antes de typecheck, tests y build. No se debe ejecutar una migración destructiva desde CI ni contra producción sin una copia de seguridad y revisión previa. El journal histórico de Drizzle conserva dialecto MySQL, por lo que la aplicación utiliza su migración PostgreSQL explícita hasta completar una migración formal de herramienta y dialecto.

## Smoke y carga

Después del build se ejecuta:

```bash
E2E_TEST=true pnpm start
SMOKE_BASE_URL=http://127.0.0.1:3000 pnpm smoke
```

El smoke verifica health, SSR, metadata, robots, sitemap, Brotli mediante negociación, y aceptación/rechazo del endpoint de Web Vitals. Artillery está disponible para pruebas manuales de baja intensidad:

```bash
pnpm exec artillery run --target http://127.0.0.1:3000 tests/load/public.yml
```

El workflow `Manual load test` sólo se inicia mediante `workflow_dispatch`. No apuntar una carga a producción sin autorización, ventana acordada y observación de errores/latencia.

## Backup y restauración de PostgreSQL

El repositorio no afirma que Render tenga una copia automática configurada para esta aplicación. La política mínima es conservar una exportación manual verificable antes de migraciones de esquema y en una frecuencia definida por el responsable de producción, además de habilitar la opción de backup/PITR del proveedor si el plan y la cuenta la ofrecen. Las exportaciones deben almacenarse fuera del servicio web, con acceso restringido, cifrado en reposo y una retención documentada.

El script local `scripts/backup-database.sh` exige `DATABASE_URL`, usa `pg_dump` en formato custom, crea el archivo con permisos privados y no imprime la URL. El operador debe subir el archivo a un almacenamiento seguro aprobado; el script no lo envía automáticamente a ningún proveedor. Después de cada backup se debe probar la restauración en una base aislada:

```bash
DATABASE_URL='postgres://...' ./scripts/backup-database.sh ./backups/newswindon-$(date +%F).dump
createdb newswindon_restore
pg_restore --clean --if-exists --no-owner --dbname newswindon_restore ./backups/newswindon-YYYY-MM-DD.dump
```

La restauración de producción requiere aprobación explícita, bloqueo temporal de escrituras, verificación de integridad y un plan de rollback. La clave `DATA_ENCRYPTION_KEY` debe estar disponible junto con el backup si contiene envelopes cifrados.

## Despliegue y rollback

El despliegue real actual es autodeploy de Render al hacer push a `main`; GitHub Actions valida y no debe presentarse como un despliegue directo a Render. El blueprint no crea una base de datos: `DATABASE_URL` se carga como secreto para apuntar a Neon Postgres, Render Postgres pago u otro PostgreSQL administrado. El workflow opcional post-deploy puede usar un deploy hook o API configurado por el operador, pero esas credenciales no se incluyen en el repositorio. Tras desplegar, comprobar `/health`, `/`, `/empresas`, headers de seguridad, robots, sitemap, login de Google y envío del formulario. Ante una regresión, usar el rollback del proveedor al commit conocido y conservar los logs/request IDs de la ventana afectada.

## Respuesta a incidentes

Ante errores 5xx, revisar primero `health`, estado de PostgreSQL, logs Pino por `requestId`, ratio de fallos de Redis y Sentry si está habilitado. No copiar tokens, cookies, URLs con credenciales ni payloads de contactos en tickets. Si se sospecha compromiso de una sesión, rotar `JWT_SECRET` tras evaluar el impacto —esto invalida todas las sesiones— y revisar los eventos `audit_logs`.
