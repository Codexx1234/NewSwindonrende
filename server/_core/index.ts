import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import path from "path";
import fs from "fs";
import helmet from "helmet";
import compression from "compression";
import sharp from "sharp";
import crypto from "crypto";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import {
  authRateLimiter,
  contactRateLimiter,
  globalRateLimiter,
  vitalsRateLimiter,
} from "./rateLimit";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import {
  checkDatabaseHealth,
  closeDatabase,
  recordPerformanceVital,
  runMigrations,
} from "../db";
import { seedComplete } from "../seed-complete";
import { sdk } from "./sdk";
import { setupAstro } from "./astro";
import {
  captureException,
  flushObservability,
  initObservability,
} from "./observability";
import { closeRedis, getRedisStatus } from "./redis";
import { logger, requestContext, serializeError } from "./logger";
import { toPublicError } from "./errors";
import { ENV } from "./env";
import { isAllowedMutationOrigin } from "./origin";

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
  initObservability();

  // The Render build path runs the guarded/idempotent database preparation step.
  // Production cold starts only verify connectivity here; local/dev still
  // self-initializes for convenience.
  if (process.env.NODE_ENV === "production") {
    await checkDatabaseHealth();
  } else {
    await runMigrations();
    await seedComplete();
  }

  const app = express();
  app.set("trust proxy", 1);
  const server = createServer(app);
  const startedAt = Date.now();

  // Correlation IDs y logging estructurado de cada request sin registrar cookies ni payloads sensibles.
  app.use((req, res, next) => {
    const suppliedId = req.get("x-request-id");
    const requestId =
      suppliedId && /^[A-Za-z0-9._-]{1,64}$/.test(suppliedId)
        ? suppliedId
        : crypto.randomUUID();
    res.setHeader("x-request-id", requestId);
    const requestStartedAt = Date.now();
    res.on("finish", () => {
      logger.info(
        {
          ...requestContext(req),
          requestId,
          statusCode: res.statusCode,
          durationMs: Date.now() - requestStartedAt,
        },
        "request completed"
      );
    });
    next();
  });

  // En producción, Render termina TLS delante de Express; redirigir cualquier
  // solicitud que llegue sin el indicador HTTPS para evitar sesiones por HTTP.
  if (
    process.env.NODE_ENV === "production" &&
    process.env.E2E_TEST !== "true"
  ) {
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
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            "https://fonts.googleapis.com",
          ],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "https:", "blob:"],
          // Astro SSR emits small inline bootstrap scripts for React island hydration.
          // Keep external scripts blocked while allowing those trusted same-origin bootstraps.
          scriptSrc: ["'self'", "'unsafe-inline'"],
          connectSrc: ["'self'"],
          frameSrc: [
            "'self'",
            "https://www.google.com",
            "https://maps.google.com",
          ],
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
    })
  );

  // El preview del editor necesita un iframe same-origin, pero solo en el modo
  // explícito de edición. Las páginas públicas normales siguen sin poder
  // embeberse para conservar la protección anti-clickjacking de Helmet.
  app.use((req, res, next) => {
    if (
      req.method === "GET" &&
      ["/", "/empresas"].includes(req.path) &&
      req.query.editor_preview === "1"
    ) {
      const policy = res.getHeader("Content-Security-Policy");
      if (typeof policy === "string") {
        res.setHeader(
          "Content-Security-Policy",
          policy.replace("frame-ancestors 'none'", "frame-ancestors 'self'")
        );
      }
      res.setHeader("X-Frame-Options", "SAMEORIGIN");
    }
    next();
  });

  // Compresión negociada: Node/Express prioriza Brotli (`br`) y usa gzip como fallback.
  app.use(compression({ threshold: 1024 }));

  // File Upload Endpoint: solo admins autenticados y con validación de contenido real.
  // Se monta antes del parser JSON global para permitir imágenes de hasta 5 MB
  // sin ampliar innecesariamente el límite de todas las APIs.
  app.post(
    "/api/upload",
    authRateLimiter,
    express.json({ limit: "7mb" }),
    async (req, res) => {
      try {
        if (!isAllowedMutationOrigin(req, ENV.publicSiteUrl)) {
          return res.status(403).json({ error: "Origen no permitido" });
        }
        const user = await sdk.authenticateRequest(req);
        if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
          return res
            .status(401)
            .json({ error: "Se requiere una sesión de administrador" });
        }

        const { image } = req.body as { image?: unknown };
        if (typeof image !== "string") {
          return res.status(400).json({ error: "Faltan datos de la imagen" });
        }

        const matches = image.match(
          /^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/i
        );
        if (!matches) {
          return res.status(400).json({ error: "Formato de imagen inválido" });
        }

        const buffer = Buffer.from(matches[2], "base64");
        const maxSize = 5 * 1024 * 1024;
        if (buffer.length === 0 || buffer.length > maxSize) {
          return res
            .status(400)
            .json({ error: "La imagen debe pesar entre 1 byte y 5 MB" });
        }

        const metadata = await sharp(buffer).metadata();
        if (
          !metadata.format ||
          !["jpeg", "png", "webp", "gif"].includes(metadata.format) ||
          !metadata.width ||
          !metadata.height ||
          metadata.width > 5_000 ||
          metadata.height > 5_000
        ) {
          return res.status(400).json({
            error: "La imagen no es válida o supera las dimensiones permitidas",
          });
        }

        const optimizedBuffer = await sharp(buffer)
          .resize(1200, null, { withoutEnlargement: true })
          .webp({ quality: 80 })
          .toBuffer();

        const cloudinaryConfigured = Boolean(
          ENV.cloudinaryCloudName && ENV.cloudinaryUploadPreset
        );
        if (cloudinaryConfigured) {
          const formData = new FormData();
          formData.set(
            "file",
            new Blob([optimizedBuffer], { type: "image/webp" }),
            "newswindon.webp"
          );
          formData.set("upload_preset", ENV.cloudinaryUploadPreset);
          formData.set("folder", "newswindon");

          const cloudinaryResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${ENV.cloudinaryCloudName}/image/upload`,
            { method: "POST", body: formData }
          );
          const cloudinaryBody = (await cloudinaryResponse
            .json()
            .catch(() => ({}))) as {
            secure_url?: string;
            error?: { message?: string };
          };

          if (cloudinaryResponse.ok && cloudinaryBody.secure_url) {
            return res.json({ url: cloudinaryBody.secure_url });
          }

          logger.warn(
            { providerError: cloudinaryBody.error?.message },
            "Cloudinary upload failed"
          );
          if (ENV.isProduction) {
            return res.status(502).json({
              error:
                "El almacenamiento de imágenes no está disponible temporalmente",
            });
          }
        } else if (ENV.isProduction) {
          logger.error("Persistent image storage is not configured in production");
          return res.status(503).json({
            error: "El almacenamiento de imágenes no está configurado",
          });
        }

        // Local filesystem fallback is intentionally development-only. Render's
        // web filesystem is ephemeral and must never be reported as durable storage.
        const fileName = `${crypto.randomUUID()}.webp`;
        const uploadDir = path.join(
          process.cwd(),
          "client",
          "public",
          "uploads"
        );
        const uploadPath = path.join(uploadDir, fileName);
        fs.mkdirSync(uploadDir, { recursive: true });

        await fs.promises.writeFile(uploadPath, optimizedBuffer);

        return res.json({ url: `/uploads/${fileName}` });
      } catch (error) {
        logger.error({ err: serializeError(error) }, "Image upload failed");
        return res.status(500).json({ error: "Error al subir la imagen" });
      }
    }
  );

  // Parsear el body antes de los endpoints JSON públicos y privados.
  app.use(express.json({ limit: "512kb" }));
  app.use(express.urlencoded({ limit: "128kb", extended: true }));

  // Las APIs no deben ser almacenadas por proxies ni navegadores. Las mutaciones
  // además exigen un Origin del mismo sitio (o la URL pública configurada).
  app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(req.method) &&
      !isAllowedMutationOrigin(req, ENV.publicSiteUrl)
    ) {
      return res.status(403).json({ error: "Origen no permitido" });
    }
    return next();
  });

  // Health check usado por Render y por smoke tests. No filtra secretos ni datos de usuario.
  app.get("/health", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      await checkDatabaseHealth();
      return res.status(200).json({
        status: "ok",
        database: "ok",
        cache: getRedisStatus(),
        uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      });
    } catch (error) {
      captureException(error, { route: "/health", check: "database" });
      return res
        .status(503)
        .json({ status: "degraded", database: "unavailable" });
    }
  });

  // Endpoint anónimo para Web Vitals; protegido para evitar que una petición pública
  // pueda llenar la base de datos con métricas falsas.
  app.post("/api/performance/vitals", vitalsRateLimiter, async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const metricName =
      typeof body?.metricName === "string" ? body.metricName.toUpperCase() : "";
    const metricValue =
      typeof body?.metricValue === "number"
        ? body.metricValue
        : Number(body?.metricValue);
    const rating = typeof body?.rating === "string" ? body.rating : "";
    const pagePath = typeof body?.pagePath === "string" ? body.pagePath : "";
    const navigationType =
      typeof body?.navigationType === "string" ? body.navigationType : null;
    const validMetric = new Set(["CLS", "INP", "LCP", "FCP", "TTFB"]).has(
      metricName
    );
    const validRating = new Set(["good", "needs-improvement", "poor"]).has(
      rating
    );
    const validPath = /^\/[A-Za-z0-9_./-]{0,180}$/.test(pagePath);

    if (
      !validMetric ||
      !Number.isFinite(metricValue) ||
      metricValue < 0 ||
      metricValue > 10_000_000 ||
      !validRating ||
      !validPath
    ) {
      return res.status(400).json({ error: "Métrica inválida" });
    }

    try {
      await recordPerformanceVital({
        metricName,
        metricValue,
        rating,
        pagePath,
        navigationType: navigationType?.slice(0, 40) ?? null,
      });
      return res.status(202).json({ accepted: true });
    } catch (error) {
      captureException(error, { route: "/api/performance/vitals", metricName });
      return res.status(503).json({ error: "No se pudo registrar la métrica" });
    }
  });

  // El sitio no necesita acceder a sensores, dispositivos ni captura de pantalla.
  app.use((_req, res, next) => {
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), usb=(), bluetooth=(), display-capture=()"
    );
    next();
  });

  // Limitador de tasa global para prevenir abusos
  app.use(globalRateLimiter);

  // OAuth callback under /api/oauth/callback
  app.use("/api/oauth", authRateLimiter);
  registerOAuthRoutes(app);

  // El formulario público puede disparar dos emails; limitarlo por IP antes de tRPC.
  app.use("/api/trpc/contacts.submit", contactRateLimiter);

  // Existing development/legacy uploads can still be served. New production
  // uploads are never written here because Render's filesystem is ephemeral.
  const uploadsDir = path.join(process.cwd(), "client", "public", "uploads");
  if (!ENV.isProduction && !fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  if (fs.existsSync(uploadsDir)) {
    app.use(
      "/uploads",
      express.static(uploadsDir, {
        etag: true,
        maxAge: "7d",
        setHeaders: res => {
          res.setHeader(
            "Cache-Control",
            "public, max-age=604800, stale-while-revalidate=86400"
          );
        },
      })
    );
  }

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

  // Última barrera para errores no controlados en rutas Express/tRPC.
  app.use(
    (
      error: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (res.headersSent) return next(error);
      const parserError = error as { type?: string };
      if (parserError.type === "entity.too.large") {
        return res
          .status(413)
          .json({ error: "El payload supera el límite permitido" });
      }
      if (parserError.type === "entity.parse.failed") {
        return res
          .status(400)
          .json({ error: "El cuerpo de la solicitud no es válido" });
      }
      captureException(error, {
        ...requestContext(req),
        requestId: res.getHeader("x-request-id"),
      });
      const publicError = toPublicError(error);
      return res.status(publicError.statusCode).json({
        error: publicError.message,
        code: publicError.code,
      });
    }
  );

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    logger.warn(
      { preferredPort, port },
      "Preferred port is busy; using fallback port"
    );
  }

  const shutdown = async (signal: string) => {
    logger.info({ signal }, "Shutdown requested");
    const forceExit = setTimeout(() => {
      logger.error("Graceful shutdown timed out");
      process.exit(1);
    }, 10_000);
    forceExit.unref();

    try {
      await new Promise<void>((resolve, reject) => {
        server.close(error => (error ? reject(error) : resolve()));
      });
      await Promise.allSettled([
        closeRedis(),
        closeDatabase(),
        flushObservability(2_000),
      ]);
      clearTimeout(forceExit);
      logger.info("Graceful shutdown completed");
      process.exit(0);
    } catch (error) {
      clearTimeout(forceExit);
      captureException(error, { phase: "shutdown", signal });
      process.exit(1);
    }
  };

  process.once("SIGTERM", () => {
    void shutdown("SIGTERM");
  });
  process.once("SIGINT", () => {
    void shutdown("SIGINT");
  });

  server.listen(port, () => {
    const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
    logger.info({ protocol, port }, "server started");
  });
}

startServer().catch(error => {
  captureException(error, { phase: "startup", error: serializeError(error) });
  process.exitCode = 1;
});
