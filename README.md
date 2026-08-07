# NewSwindon - Instituto de Inglés

Aplicación web completa para gestión del instituto, 100% independiente y gratuita.

## Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + tRPC
- **Base de datos**: SQLite (archivo local, sin servidor)
- **Chatbot IA**: Google Gemini API (gratis)
- **Mapa**: Leaflet + OpenStreetMap (gratis, sin API key)
- **Email**: Gmail SMTP

## Primeros pasos

### 1. Instalar dependencias

```bash
npm install -g pnpm   # si no tenés pnpm
pnpm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Editá `.env` con tus valores:

| Variable | Descripción | Requerida |
|---|---|---|
| `JWT_SECRET` | Secreto aleatorio para sesiones | ✅ |
| `INITIAL_ADMIN_EMAIL` | Email del admin inicial | ✅ |
| `INITIAL_ADMIN_PASSWORD` | Contraseña del admin inicial. Si se omite, se generará una contraseña aleatoria y se mostrará en la consola. | ❌ |
| `GEMINI_API_KEY` | API key de Google Gemini (gratis) | Para chatbot IA |
| `EMAIL_USER` | Email de Gmail para enviar mails | Para emails |
| `EMAIL_PASSWORD` | Contraseña de aplicación de Gmail | Para emails |

### 3. Obtener API key de Gemini (gratis)

1. Ir a https://aistudio.google.com/app/apikey
2. Crear un proyecto y generar API key
3. Copiarla en `GEMINI_API_KEY` del `.env`

### 4. Configurar Gmail (opcional)

1. Activar verificación en dos pasos en tu cuenta Google
2. Ir a Seguridad → Contraseñas de aplicaciones
3. Generar una contraseña para "Correo"
4. Usarla como `EMAIL_PASSWORD` en `.env`

### 5. Iniciar en desarrollo

```bash
pnpm dev
```

La app abre en http://localhost:3000

### 6. Panel de administración

- URL: http://localhost:3000/admin
- Usuario: el que definiste en `INITIAL_ADMIN_EMAIL`
- Contraseña: la que definiste en `INITIAL_ADMIN_PASSWORD` (o la generada aleatoriamente en la consola del servidor al iniciar por primera vez)

## Despliegue en producción

### Opción A: Railway (recomendado, gratis)
1. Crear cuenta en railway.app
2. Conectar el repo de GitHub
3. Agregar variables de entorno en Railway
4. Deploy automático

### Opción B: Render (gratis)
1. Crear cuenta en render.com
2. Nuevo Web Service → conectar repo
3. Build command: `pnpm install && pnpm build`
4. Start command: `pnpm start`

### Opción C: VPS propio
```bash
pnpm build
NODE_ENV=production pnpm start
```

## Base de datos

La base de datos SQLite se crea automáticamente como `newswindon.db` la primera vez que iniciás el servidor. No necesitás configurar nada.

Para producción, el archivo `newswindon.db` persiste entre reinicios siempre que el disco del servidor no se borre.

## Funcionalidades

- ✅ **Página principal** - Hero, cursos, testimonios, galería, contacto
- ✅ **Página empresas** - Contenido específico para empresas
- ✅ **Formulario de contacto** - Con envío de email
- ✅ **Chatbot con IA** - Powered by Google Gemini
- ✅ **Mapa de ubicación** - OpenStreetMap sin API key
- ✅ **Panel admin** - Gestión completa
  - Contactos (CRM)
  - Citas/Turnos
  - Testimonios
  - Galería de imágenes
  - FAQs del chatbot
  - Métricas
  - Configuración del sitio
