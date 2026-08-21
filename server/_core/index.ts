import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import path from "path";
import fs from "fs";
import helmet from "helmet";
import sharp from "sharp";
import crypto from "crypto";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { authRateLimiter, contactRateLimiter, globalRateLimiter } from "./rateLimit";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { runMigrations } from "../db";
import { seedComplete } from "../seed-complete";
import { sdk } from "./sdk";
import { setupAstro } from "./astro";

async function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  // Run database migrations before starting the server
  await runMigrations().catch(err => console.error("Migration failed:", err));
  await seedComplete().catch(err => console.error("Seeding failed:", err));

  const app = express();
  app.set("trust proxy", 1);
  const server = createServer(app);

  // En producción, Render termina TLS delante de Express; redirigir cualquier
  // solicitud que llegue sin el indicador HTTPS para evitar sesiones por HTTP.
  if (process.env.NODE_ENV === "production" && process.env.E2E_TEST !== "true") {
    app.use((req, res, next) => {
      if (req.secure || req.headers["x-forwarded-proto"] === "https") {
        return next();
      }
      const host = req.get("host");
      if (!host) return res.status(400).send("Solicitud inválida");
      return res.redirect(308, `https://${host}${req.originalUrl}`);
    });
  }

  // Seguridad: Configuración de cabeceras HTTP con Helmet
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        // Astro SSR emits small inline bootstrap scripts for React island hydration.
        // Keep external scripts blocked while allowing those trusted same-origin bootstraps.
        scriptSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'"],
        frameSrc: ["'self'", "https://www.google.com", "https://maps.google.com"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    referrerPolicy: {
      policy: "strict-origin-when-cross-origin",
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }));

  // El sitio no necesita acceder a sensores, dispositivos ni captura de pantalla.
  app.use((_req, res, next) => {
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), usb=(), bluetooth=(), display-capture=()",
    );
    next();
  });

  // Limitador de tasa global para prevenir abusos
  app.use(globalRateLimiter);

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "16mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));

  // OAuth callback under /api/oauth/callback
  app.use("/api/oauth", authRateLimiter);
  registerOAuthRoutes(app);

  // El formulario público puede disparar dos emails; limitarlo por IP antes de tRPC.
  app.use("/api/trpc/contacts.submit", contactRateLimiter);

  // Serve uploaded images statically (MUST be before Vite/static middleware)
  // In dev, Vite serves from client/public/, so uploads go there. In prod, from dist/public/.
  const uploadsDir = path.join(process.cwd(), "client", "public", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use("/uploads", express.static(uploadsDir));

  // File Upload Endpoint: solo admins autenticados y con validación de contenido real.
  app.post("/api/upload", authRateLimiter, async (req, res) => {
    try {
      const user = await sdk.authenticateRequest(req);
      if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
        return res.status(401).json({ error: "Se requiere una sesión de administrador" });
      }

      const { image } = req.body as { image?: unknown };
      if (typeof image !== "string") {
        return res.status(400).json({ error: "Faltan datos de la imagen" });
      }

      const matches = image.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/i);
      if (!matches) {
        return res.status(400).json({ error: "Formato de imagen inválido" });
      }

      const buffer = Buffer.from(matches[2], "base64");
      const maxSize = 10 * 1024 * 1024;
      if (buffer.length === 0 || buffer.length > maxSize) {
        return res.status(400).json({ error: "La imagen debe pesar entre 1 byte y 10 MB" });
      }

      const metadata = await sharp(buffer).metadata();
      if (!metadata.format || !["jpeg", "png", "webp", "gif"].includes(metadata.format)) {
        return res.status(400).json({ error: "El contenido no es una imagen válida" });
      }

      const fileName = `${crypto.randomUUID()}.webp`;
      const uploadDir = path.join(process.cwd(), "client", "public", "uploads");
      const uploadPath = path.join(uploadDir, fileName);
      fs.mkdirSync(uploadDir, { recursive: true });

      await sharp(buffer)
        .resize(1200, null, { withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(uploadPath);

      return res.json({ url: `/uploads/${fileName}` });
    } catch (error) {
      console.error("[Upload Error]:", error instanceof Error ? error.message : "unknown error");
      return res.status(500).json({ error: "Error al subir la imagen" });
    }
  });

  // Login local: limitar intentos antes del middleware tRPC.
  app.use("/api/trpc/auth.login", authRateLimiter);

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    await setupAstro(app);
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
    console.log(`Server running on ${protocol}://localhost:${port}/`);
  });
}

startServer().catch(console.error);
