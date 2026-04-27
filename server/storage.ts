/**
 * Storage local - reemplaza el storage de Manus.
 * Las imágenes se guardan en /public/uploads/ (ya implementado en index.ts).
 * Este módulo existe para compatibilidad con imageGeneration.ts.
 */
import fs from "fs";
import path from "path";

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  _contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const key = relKey.replace(/^\/+/, "");
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const fileName = path.basename(key);
  const filePath = path.join(uploadDir, fileName);
  
  if (typeof data === "string") {
    fs.writeFileSync(filePath, data, "utf-8");
  } else {
    fs.writeFileSync(filePath, data);
  }

  return { key, url: `/uploads/${fileName}` };
}

export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const key = relKey.replace(/^\/+/, "");
  const fileName = path.basename(key);
  return { key, url: `/uploads/${fileName}` };
}
