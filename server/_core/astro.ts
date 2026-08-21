import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import type { IncomingMessage, ServerResponse } from "http";

type AstroHandler = (request: IncomingMessage, response: ServerResponse) => void | Promise<void>;

type AstroEntry = {
  handler?: AstroHandler;
};

const publicRoutes = new Set(["/", "/empresas"]);

function shouldUseAstro(pathname: string) {
  return publicRoutes.has(pathname) || pathname.startsWith("/_astro/") || pathname === "/_image";
}

/**
 * Mounts the built Astro handler without taking ownership of API or admin routes.
 * Returns false when the Astro artifact is unavailable, allowing the legacy Vite
 * server to remain a safe fallback during local development and rollback.
 */
export async function setupAstro(app: Express): Promise<boolean> {
  const entryPath = path.resolve(process.cwd(), "dist", "astro", "server", "entry.mjs");

  if (!fs.existsSync(entryPath)) {
    console.warn(`[Astro] Build not found at ${entryPath}; using the legacy React server.`);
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
    throw new Error(`[Astro] The server entry does not export a handler: ${entryPath}`);
  }

  app.use((req, res, next) => {
    if (!shouldUseAstro(req.path)) {
      next();
      return;
    }

    Promise.resolve(entry.handler?.(req, res)).catch(next);
  });

  app.use("/_astro", express.static(path.resolve(process.cwd(), "dist", "astro", "client"), {
    immutable: true,
    maxAge: "1y",
  }));

  console.log("[Astro] Public routes mounted: / and /empresas");
  return true;
}
