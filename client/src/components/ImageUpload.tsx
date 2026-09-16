import { useState, useCallback } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ImageUploadProps {
  onUploadSuccess: (url: string) => void;
  currentUrl?: string;
}

type UploadResponse = {
  url?: string;
  error?: string;
};

export function ImageUpload({ onUploadSuccess, currentUrl }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);

  const handleUpload = useCallback(
    async (file: File) => {
      const allowedTypes = new Set([
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
      ]);
      if (!allowedTypes.has(file.type)) {
        toast.error("Por favor, seleccioná una imagen JPG, PNG, WEBP o GIF.");
        return;
      }

      if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
        toast.error("La imagen debe pesar menos de 5 MB.");
        return;
      }

      setIsUploading(true);

      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") {
              resolve(reader.result);
            } else {
              reject(new Error("El archivo no pudo convertirse a imagen"));
            }
          };
          reader.onerror = () => reject(new Error("Error al leer el archivo"));
          reader.readAsDataURL(file);
        });

        const response = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64 }),
        });

        const responseBody = (await response
          .json()
          .catch(() => ({}))) as UploadResponse;
        if (!response.ok || !responseBody.url) {
          throw new Error(responseBody.error || "Error al subir la imagen");
        }

        setPreview(responseBody.url);
        onUploadSuccess(responseBody.url);
        toast.success("Imagen subida correctamente");
      } catch (error: unknown) {
        toast.error(
          error instanceof Error ? error.message : "No se pudo subir la imagen."
        );
      } finally {
        setIsUploading(false);
      }
    },
    [onUploadSuccess]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(false);
      const file = event.dataTransfer.files[0];
      if (file) void handleUpload(file);
    },
    [handleUpload]
  );

  const onFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void handleUpload(file);
    event.target.value = "";
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          "relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 flex flex-col items-center justify-center gap-4 cursor-pointer",
          isDragging
            ? "border-primary bg-primary/5 scale-[1.02]"
            : "border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/50",
          preview && "p-2"
        )}
        onClick={() =>
          !isUploading && document.getElementById("file-upload")?.click()
        }
      >
        <input
          id="file-upload"
          type="file"
          className="hidden"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={onFileSelect}
          disabled={isUploading}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2 py-8">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">
              Subiendo imagen...
            </p>
          </div>
        ) : preview ? (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden group">
            <img
              src={preview}
              alt="Vista previa de la imagen seleccionada"
              className="w-full h-full object-cover"
              onError={() => {
                setPreview(null);
                toast.error("Error al cargar la vista previa de la imagen");
              }}
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <p className="text-white text-sm font-medium">
                Hacé clic para cambiar la imagen
              </p>
            </div>
            <button
              type="button"
              aria-label="Quitar imagen"
              onClick={event => {
                event.stopPropagation();
                setPreview(null);
                onUploadSuccess("");
              }}
              className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold">
                Hacé clic o arrastrá una imagen
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                PNG, JPG, WEBP o GIF (máx. 5 MB)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
