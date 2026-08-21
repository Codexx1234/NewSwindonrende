# NewSwindon

Aplicación web para la gestión y presentación del instituto de inglés NewSwindon. Incluye sitio público, página para empresas, formulario de contactos, chatbot, métricas y panel administrativo protegido.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, tRPC |
| Persistencia | PostgreSQL, Drizzle ORM |
| Autenticación | Sesión httpOnly y Google OAuth 2.0 |
| Correo | Resend opcional |
| Chatbot | FAQs administrables y fallback de LLM |
| Despliegue | Render |

## Desarrollo local

```bash
pnpm install
cp .env.example .env
pnpm dev
```

La aplicación queda disponible en `http://localhost:3000`.

## Variables de entorno

| Variable | Descripción | Requerida |
|---|---|---|
| `DATABASE_URL` | URL de PostgreSQL | Sí |
| `JWT_SECRET` | Secreto de sesiones de al menos 16 caracteres | Sí |
| `INITIAL_ADMIN_EMAIL` | Correo del administrador inicial | Sí |
| `INITIAL_ADMIN_PASSWORD` | Contraseña inicial del administrador local | Recomendado como respaldo |
| `GOOGLE_CLIENT_ID` | Client ID de Google Cloud OAuth | Para Google OAuth |
| `GOOGLE_CLIENT_SECRET` | Client secret de Google Cloud OAuth | Para Google OAuth |
| `GOOGLE_REDIRECT_URI` | Callback, por ejemplo `https://newswindon.com/api/oauth/google/callback` | Recomendado en producción |
| `GOOGLE_ALLOWED_EMAILS` | Lista separada por comas de correos autorizados | Sí para Google OAuth |
| `RESEND_API_KEY` | API key de Resend | Necesaria para entregar emails |
| `EMAIL_FROM` | Remitente de un dominio verificado en Resend, por ejemplo `NewSwindon <contacto@newswindon.com>` | Necesaria para entregar emails |
| `ADMIN_EMAIL` | Correo que recibe las consultas nuevas, por ejemplo `gabinicogomez@gmail.com` | Recomendado en producción |
| `GEMINI_API_KEY` | API key para respuestas LLM del chatbot | Opcional; las FAQs funcionan sin ella |

La configuración de Render deja autorizado por defecto a `gabinicogomez@gmail.com`. Los secretos de Google (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) y la URL final de callback deben cargarse en los secretos del servicio, no en el código fuente. En Google Cloud, la URI autorizada debe coincidir exactamente con:

```text
https://newswindon.com/api/oauth/google/callback
```

El acceso de Google valida el estado anti-CSRF, verifica el correo recibido por Google, comprueba la lista permitida y crea la misma sesión administrativa httpOnly usada por el login local. Un correo no autorizado no puede entrar aunque tenga una cuenta válida de Google.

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

El archivo `render.yaml` define el servicio Node, PostgreSQL, `JWT_SECRET` generado, el correo autorizado, las variables públicas y los secretos OAuth/Resend. Después de conectar el repositorio, hay que completar en Render los valores marcados como `sync: false`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `RESEND_API_KEY` y `EMAIL_FROM`. En Resend, el dominio del remitente debe estar verificado y su DNS debe conservar los registros SPF/DKIM indicados por el panel; después conviene comenzar con DMARC `p=none`, revisar los reportes y endurecer gradualmente la política.
