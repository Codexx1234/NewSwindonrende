# NewSwindon

Aplicación web para la gestión y presentación del instituto de inglés NewSwindon. Incluye sitio público, página para empresas, formulario de contactos, chatbot, métricas y panel administrativo protegido.

## Stack

| Capa          | Tecnología                            |
| ------------- | ------------------------------------- |
| Frontend      | React, TypeScript, Vite, Tailwind CSS |
| Backend       | Node.js, Express, tRPC                |
| Persistencia  | PostgreSQL, Drizzle ORM               |
| Autenticación | Sesión httpOnly y Google OAuth 2.0    |
| Correo        | Resend opcional                       |
| Chatbot       | FAQs administrables y fallback de LLM |
| Despliegue    | Render                                |

## Desarrollo local

```bash
pnpm install
cp .env.example .env
pnpm dev
```

La aplicación queda disponible en `http://localhost:3000`.

## Variables de entorno

| Variable                 | Descripción                                                                                      | Requerida                             |
| ------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------- |
| `DATABASE_URL`           | URL pooled de PostgreSQL para la aplicación                                                      | Sí                                    |
| `DATABASE_URL_UNPOOLED`  | URL directa de PostgreSQL para migraciones                                                       | Recomendado en Neon                   |
| `JWT_SECRET`             | Secreto estable de sesiones de al menos 32 caracteres                                            | Sí                                    |
| `INITIAL_ADMIN_EMAIL`    | Correo del administrador inicial                                                                 | Sí                                    |
| `INITIAL_ADMIN_PASSWORD` | Contraseña inicial del administrador local; sólo se usa si la base no tiene usuarios             | Recomendado como respaldo             |
| `ADMIN_PASSWORD_RESET`   | Reset temporal de contraseña para `INITIAL_ADMIN_EMAIL`; borrar después de entrar                | Sólo recuperación                     |
| `GOOGLE_CLIENT_ID`       | Client ID de Google Cloud OAuth                                                                  | Para Google OAuth                     |
| `GOOGLE_CLIENT_SECRET`   | Client secret de Google Cloud OAuth                                                              | Para Google OAuth                     |
| `GOOGLE_REDIRECT_URI`    | Callback, por ejemplo `https://newswindon.com/api/oauth/google/callback`                         | Recomendado en producción             |
| `GOOGLE_ALLOWED_EMAILS`  | Lista separada por comas de correos autorizados                                                  | Sí para Google OAuth                  |
| `RESEND_API_KEY`         | API key de Resend                                                                                | Necesaria para entregar emails        |
| `EMAIL_FROM`             | Remitente de un dominio verificado en Resend, por ejemplo `NewSwindon <contacto@newswindon.com>` | Necesaria para entregar emails        |
| `ADMIN_EMAIL`            | Correo que recibe las consultas nuevas, por ejemplo `gabinicogomez@gmail.com`                    | Recomendado en producción             |
| `GEMINI_API_KEY`         | API key para respuestas LLM del chatbot                                                          | Opcional; las FAQs funcionan sin ella |

La configuración de Render deja autorizado por defecto a `gabinicogomez@gmail.com`. Los secretos de Google (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) y la URL final de callback deben cargarse en los secretos del servicio, no en el código fuente. En Google Cloud, la URI autorizada debe coincidir exactamente con:

```text
https://newswindon.com/api/oauth/google/callback
```

El acceso de Google valida el estado anti-CSRF, verifica el correo recibido por Google, comprueba la lista permitida y crea la misma sesión administrativa httpOnly usada por el login local. Un correo no autorizado no puede entrar aunque tenga una cuenta válida de Google.

Si el login local rechaza una contraseña que está cargada en secretos, revisar si el usuario ya existía: `INITIAL_ADMIN_PASSWORD` no actualiza contraseñas existentes. Para recuperar acceso, configurar temporalmente `ADMIN_PASSWORD_RESET` en Render con una contraseña nueva, desplegar/reiniciar, entrar con `INITIAL_ADMIN_EMAIL` y esa contraseña, y luego borrar `ADMIN_PASSWORD_RESET`. `JWT_SECRET` debe mantenerse estable entre deploys; cambiarlo invalida las sesiones existentes.

## Panel de administración

El panel se encuentra en `/admin`. El botón **Continuar con Google** inicia el flujo OAuth; el login local queda disponible como respaldo. Las secciones administrativas cubren contactos, testimonios, galería, FAQs del chatbot, métricas y configuración del sitio. La funcionalidad de reservas fue retirada del panel y del router de la aplicación.

## Funcionalidades públicas

La página principal presenta cursos, testimonios, galería, contacto y métricas básicas. La página `/empresas` contiene la propuesta para capacitación corporativa y carga de forma independiente de datos opcionales. El chatbot aparece por defecto y solo se oculta si la configuración `feature_chatbot` tiene explícitamente el valor `false`; usa primero las FAQs configuradas desde el panel y luego el proveedor LLM si está disponible.

## Comandos de verificación

```bash
pnpm check
pnpm test
pnpm build
```

### Notificaciones del formulario

Cada envío válido crea el contacto en la base y, cuando Resend está configurado, despacha dos emails con plantillas HTML y texto plano: una confirmación cuidada para la persona que completó el formulario y una alerta completa para `ADMIN_EMAIL`. La alerta interna incluye un enlace para responder directamente al interesado; la confirmación usa `reply-to` apuntando a la academia. Las llamadas incorporan claves de idempotencia para evitar duplicados si una solicitud se reintenta.

Para activar la entrega en Render, hay que crear una API key en Resend, verificar el dominio desde el que se enviará y configurar `RESEND_API_KEY` y `EMAIL_FROM`. Resend recomienda verificar un dominio propio y habilitar SPF, DKIM y luego DMARC para mejorar autenticación y reputación de entrega. No se debe usar una dirección de Gmail como `EMAIL_FROM`; Gmail debe utilizarse como destinatario administrativo mediante `ADMIN_EMAIL`.

Sin `RESEND_API_KEY`, el formulario sigue guardando la consulta y devuelve un mensaje honesto indicando que la respuesta llegará por email o WhatsApp, pero no afirma que se haya enviado una confirmación. Las pruebas no requieren una clave real de Resend. Si no hay PostgreSQL local disponible, las consultas de configuración utilizan valores de respaldo para que el sitio público y el chatbot no desaparezcan por una caída temporal de la base.

## Despliegue en Render

El archivo `render.yaml` define el servicio Node, ejecuta migraciones antes de publicar una nueva versión y deja los secretos fuera del repositorio. La base se configura mediante `DATABASE_URL` como secreto de Render; para producción gratuita o de bajo costo conviene usar Neon Postgres o una base Render paga. No usar Render Postgres free para datos reales: vence a los 30 días y no incluye backups.

Después de conectar el repositorio, hay que completar en Render los valores marcados como `sync: false`: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET`, `INITIAL_ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `RESEND_API_KEY` y `EMAIL_FROM`. En Neon, usar la URL pooled para `DATABASE_URL` y la URL directa, sin `-pooler`, para `DATABASE_URL_UNPOOLED`. `ADMIN_PASSWORD_RESET` queda reservado para recuperación temporal de acceso. En Resend, el dominio del remitente debe estar verificado y su DNS debe conservar los registros SPF/DKIM indicados por el panel; después conviene comenzar con DMARC `p=none`, revisar los reportes y endurecer gradualmente la política.

## Observabilidad, rendimiento y seguridad

La aplicación incluye logging estructurado con Pino, captura Sentry opt-in, Web Vitals anónimos y un resumen administrativo de rendimiento. `REDIS_URL` habilita Valkey/Redis opcional para cache de settings y revocación de sesiones; sin esa variable la aplicación sigue funcionando con degradación segura. La compresión negocia Brotli antes que gzip cuando el cliente lo soporta, y los uploads tienen cache público corto mientras los assets versionados de Vite conservan cache inmutable.

`DATA_ENCRYPTION_KEY` es opcional y nunca debe reutilizar `JWT_SECRET`. Si se configura, debe contener exactamente 32 bytes codificados en 64 caracteres hexadecimales o 43 caracteres base64url. Los nuevos campos sensibles seleccionados de contactos usan un envelope AES-256-GCM; las filas legacy se mantienen compatibles y no se re-encriptan silenciosamente sin un plan de rotación y recuperación.

El flujo Google usa PKCE S256, estado anti-CSRF, cookie de corta duración y la allowlist exclusiva configurada por `GOOGLE_ALLOWED_EMAILS`; en producción debe contener únicamente `gabinicogomez@gmail.com` para este proyecto. Las sesiones JWT incluyen identificador único y expiración, y logout revoca el identificador en Redis cuando el store está disponible. Todos los cambios administrativos relevantes se registran sin tokens, contraseñas ni valores completos de campos privados.

## Operación y calidad

La guía detallada está en [`docs/operations.md`](docs/operations.md) y la arquitectura en [`docs/architecture.md`](docs/architecture.md). Las decisiones relevantes se registran en [`docs/adr/`](docs/adr/). Render usa `/health` como health check; PostgreSQL es requisito de readiness, mientras Redis y Sentry son opcionales. El blueprint deja secretos con `sync: false`, por lo que deben configurarse en Render y no en Git.

| Comando                                                                 | Propósito                                  |
| ----------------------------------------------------------------------- | ------------------------------------------ |
| `pnpm check`                                                            | TypeScript estricto                        |
| `pnpm lint`                                                             | ESLint con reglas React/TypeScript         |
| `pnpm format:check`                                                     | Prettier sobre el alcance mantenido        |
| `pnpm test`                                                             | Unit tests y helpers de seguridad          |
| `pnpm db:migrate:check`                                                 | Migraciones PostgreSQL idempotentes        |
| `pnpm build`                                                            | Astro, Vite y servidor de producción       |
| `SMOKE_BASE_URL=http://127.0.0.1:3000 pnpm smoke`                       | Health, SSR, metadata, Brotli y Web Vitals |
| `pnpm lighthouse`                                                       | Lighthouse sobre `/` y `/empresas`         |
| `pnpm exec artillery run tests/load/public.yml`                         | Carga manual y de baja intensidad          |
| `DATABASE_URL=... scripts/backup-database.sh /ruta/privada/backup.dump` | Backup manual custom-format                |

El workflow de carga es manual y debe apuntar sólo a localhost, staging o un entorno cuya prueba haya sido autorizada. No se ejecuta contra Render en cada push. Los backups no se declaran automáticos: el operador debe definir retención, almacenamiento cifrado y una prueba periódica de restauración con el proveedor de PostgreSQL.
