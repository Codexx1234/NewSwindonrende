/**
 * Image generation - deshabilitado (requiere API paga).
 * El upload de imágenes funciona normalmente via /api/upload (local con sharp).
 */

export type GenerateImageOptions = {
  prompt: string;
};

export type GenerateImageResponse = {
  url?: string;
};

export async function generateImage(
  _options: GenerateImageOptions
): Promise<GenerateImageResponse> {
  throw new Error(
    "Generación de imágenes con IA no disponible. Subí imágenes manualmente desde el panel de administración."
  );
}
