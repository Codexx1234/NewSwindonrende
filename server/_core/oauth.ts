/**
 * OAuth routes - Manus OAuth eliminado.
 * El login se hace por email/password directamente en routers.ts (auth.login).
 * Este archivo existe solo para no romper imports en index.ts.
 */
import type { Express } from "express";

export function registerOAuthRoutes(_app: Express) {
  // No se registran rutas OAuth de Manus.
  // El login es 100% local via tRPC auth.login
}
