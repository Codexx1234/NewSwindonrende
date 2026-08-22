import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import type { IncomingMessage, ServerResponse } from "http";

type AstroHandler = (
  request: IncomingMessage,
  response: ServerResponse
) => void | Promise<void>;

type AstroEntry = {
  handler?: AstroHandler;
};

const publicRoutes = new Set(["/", "/empresas"]);

export function isEditorPreviewRequest(url: string | undefined) {
  if (!url) return false;
  try {
    return (
      new URL(url, "http://localhost").searchParams.get("editor_preview") ===
      "1"
    );
  } catch {
    return false;
  }
}

function shouldUseAstro(pathname: string) {
  return (
    publicRoutes.has(pathname) ||
    pathname.startsWith("/_astro/") ||
    pathname === "/_image"
  );
}

/**
 * Mounts the built Astro handler without taking ownership of API or admin routes.
 * Returns false when the Astro artifact is unavailable, allowing the legacy Vite
 * server to remain a safe fallback during local development and rollback.
 */
export async function setupAstro(app: Express): Promise<boolean> {
  const entryPath = path.resolve(
    process.cwd(),
    "dist",
    "astro",
    "server",
    "entry.mjs"
  );

  if (!fs.existsSync(entryPath)) {
    console.warn(
      `[Astro] Build not found at ${entryPath}; using the legacy React server.`
    );
    return false;
  }

  const previousAutostart = process.env.ASTRO_NODE_AUTOSTART;
  process.env.ASTRO_NODE_AUTOSTART = "disabled";

  let entry: AstroEntry;
  try {
    entry = (await import(pathToFileURL(entryPath).href)) as AstroEntry;
  } finally {
    if (previousAutostart === undefined) {
      delete process.env.ASTRO_NODE_AUTOSTART;
    } else {
      process.env.ASTRO_NODE_AUTOSTART = previousAutostart;
    }
  }
  if (typeof entry.handler !== "function") {
    throw new Error(
      `[Astro] The server entry does not export a handler: ${entryPath}`
    );
  }

  app.use((req, res, next) => {
    if (!shouldUseAstro(req.path)) {
      next();
      return;
    }

    const editorPreview = isEditorPreviewRequest(req.url);

    if (req.method === "GET" || req.method === "HEAD") {
      // La preview transporta borradores locales por postMessage; no debe quedar
      // en la caché de un navegador o proxy. El HTML público normal sí usa un
      // cache corto para no dejar obsoletos durante mucho tiempo los datos editables.
      res.setHeader(
        "Cache-Control",
        editorPreview
          ? "no-store"
          : "public, max-age=60, stale-while-revalidate=300"
      );
    } else {
      res.setHeader("Cache-Control", "no-store");
    }

    Promise.resolve(entry.handler?.(req, res)).catch(next);
  });

  const astroClientPath = path.resolve(
    process.cwd(),
    "dist",
    "astro",
    "client"
  );
  app.use(
    "/_astro",
    express.static(astroClientPath, {
      immutable: true,
      maxAge: "1y",
    })
  );
  app.use(
    express.static(astroClientPath, {
      index: false,
      maxAge: "1d",
      setHeaders: response => {
        response.setHeader(
          "Cache-Control",
          "public, max-age=86400, stale-while-revalidate=604800"
        );
      },
    })
  );

  console.log("[Astro] Public routes mounted: / and /empresas");
  return true;
}
