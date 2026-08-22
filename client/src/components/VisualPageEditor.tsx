import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  History,
  Image as ImageIcon,
  Info,
  Layers3,
  Loader2,
  Monitor,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Trash2,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ConfirmActionDialog from "@/components/ConfirmActionDialog";
import type {
  PageComponentProperties,
  PageComponentType,
  PageSlug,
} from "../../../shared/pageContent";

const PAGE_LABELS: Record<PageSlug, string> = {
  home: "Inicio",
  empresas: "Empresas",
};

const TYPE_LABELS: Record<PageComponentType, string> = {
  text: "Texto",
  image: "Imagen",
  section: "Sección",
  button: "Botón",
};

type EditorRow = {
  id: number;
  pageSlug: string;
  componentId: string;
  componentType: string;
  section: string;
  label: string;
  properties: PageComponentProperties;
  publishedProperties: PageComponentProperties;
  sortOrder: number;
  publishedSortOrder: number;
  isVisible: boolean;
  publishedIsVisible: boolean;
  isDeleted: boolean;
  publishedAt: Date | null;
};

type HistoryRow = {
  id: number;
  componentId: string;
  changedAt: Date;
  changedBy: number | null;
  changeReason: string | null;
  action: string;
  newProperties: PageComponentProperties;
};

function asComponentType(value: string): PageComponentType {
  return value === "image" || value === "section" || value === "button"
    ? value
    : "text";
}

function asProperties(value: unknown): PageComponentProperties {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as PageComponentProperties)
    : {};
}

function asText(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function textTag(value: unknown): "p" | "h1" | "h2" | "h3" | "span" {
  return value === "h1" || value === "h2" || value === "h3" || value === "span"
    ? value
    : "p";
}

function previewTextStyle(
  properties: PageComponentProperties
): React.CSSProperties {
  const style: React.CSSProperties = {};
  const color = asText(properties.color);
  if (/^#[0-9a-f]{3,8}$/i.test(color)) style.color = color;
  const fontSize = asNumber(properties.fontSize);
  if (fontSize > 0) style.fontSize = `${Math.min(Math.max(fontSize, 8), 96)}px`;
  const lineHeight = asNumber(properties.lineHeight);
  if (lineHeight > 0) style.lineHeight = Math.min(Math.max(lineHeight, 1), 2.4);
  if (properties.align === "center" || properties.align === "right")
    style.textAlign = properties.align;
  const weightMap: Record<string, number> = {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    black: 900,
  };
  const fontWeight = weightMap[asText(properties.fontWeight)];
  if (fontWeight) style.fontWeight = fontWeight;
  return style;
}

function PreviewComponent({
  row,
  properties,
  selected,
  onSelect,
}: {
  row: EditorRow;
  properties: PageComponentProperties;
  selected: boolean;
  onSelect: () => void;
}) {
  const type = asComponentType(row.componentType);
  const hidden = row.isDeleted || !row.isVisible;
  const wrapperClass = `group relative rounded-2xl border p-3 transition-shadow ${
    selected
      ? "border-[#246bce] bg-[#eef5ff] shadow-[0_0_0_3px_rgba(36,107,206,0.14)]"
      : "border-slate-200 bg-white hover:border-[#8ab4ee] hover:shadow-sm"
  } ${hidden ? "opacity-55" : ""}`;

  return (
    <button
      type="button"
      className={wrapperClass}
      onClick={onSelect}
      aria-label={`Editar ${row.label}`}
    >
      <span className="mb-2 flex items-center justify-between gap-2 text-left text-[0.68rem] font-bold uppercase tracking-[0.12em] text-slate-500">
        <span>
          {row.section} · {TYPE_LABELS[type]}
        </span>
        <Pencil
          className="h-3.5 w-3.5 text-[#246bce] opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden="true"
        />
      </span>
      {type === "text" &&
        (() => {
          const Tag = textTag(properties.tag);
          return (
            <Tag
              className="block text-left text-slate-900"
              style={previewTextStyle(properties)}
            >
              {asText(properties.text, row.label)}
            </Tag>
          );
        })()}
      {type === "image" && (
        <div className="overflow-hidden rounded-xl bg-slate-100">
          {asText(properties.imageUrl) ? (
            <img
              src={asText(properties.imageUrl)}
              alt={asText(properties.imageAlt, row.label)}
              className="max-h-48 w-full object-cover"
              style={{
                objectFit:
                  properties.objectFit === "contain" ? "contain" : "cover",
              }}
              loading="lazy"
            />
          ) : (
            <div className="flex h-28 items-center justify-center text-slate-400">
              <ImageIcon className="h-8 w-8" aria-hidden="true" />
            </div>
          )}
        </div>
      )}
      {type === "button" && (
        <span className="inline-flex rounded-full bg-[#ef6f61] px-4 py-2 text-sm font-bold text-white">
          {asText(properties.label, row.label)}{" "}
          <span className="ml-2" aria-hidden="true">
            →
          </span>
        </span>
      )}
      {type === "section" && (
        <div
          className="flex min-h-20 items-center rounded-xl border border-dashed border-slate-300 px-4 text-sm text-slate-500"
          style={{
            backgroundColor: /^#[0-9a-f]{3,8}$/i.test(
              asText(properties.backgroundColor)
            )
              ? asText(properties.backgroundColor)
              : undefined,
            paddingTop: `${asNumber(properties.paddingTop)}px`,
            paddingBottom: `${asNumber(properties.paddingBottom)}px`,
          }}
        >
          Contenedor de sección · estilo seguro
        </div>
      )}
      {hidden && (
        <span className="absolute right-3 top-9 rounded-full bg-slate-200 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-600">
          Oculto
        </span>
      )}
    </button>
  );
}

function PropertyEditor({
  row,
  properties,
  onChange,
}: {
  row: EditorRow;
  properties: PageComponentProperties;
  onChange: (next: PageComponentProperties) => void;
}) {
  const type = asComponentType(row.componentType);
  const set = (key: string, value: unknown) =>
    onChange({ ...properties, [key]: value });

  if (type === "text") {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="editor-text">Contenido de texto</Label>
          <Textarea
            id="editor-text"
            value={asText(properties.text)}
            onChange={event => set("text", event.target.value)}
            rows={6}
            maxLength={4000}
          />
          <p className="text-xs text-slate-500">
            Texto plano seguro. No se interpreta HTML ni código.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="editor-tag">Etiqueta semántica</Label>
            <Select
              value={textTag(properties.tag)}
              onValueChange={value => set("tag", value)}
            >
              <SelectTrigger id="editor-tag">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="h1">Título H1</SelectItem>
                <SelectItem value="h2">Título H2</SelectItem>
                <SelectItem value="h3">Título H3</SelectItem>
                <SelectItem value="p">Párrafo</SelectItem>
                <SelectItem value="span">Texto breve</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="editor-align">Alineación</Label>
            <Select
              value={
                properties.align === "center" || properties.align === "right"
                  ? properties.align
                  : "left"
              }
              onValueChange={value => set("align", value)}
            >
              <SelectTrigger id="editor-align">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">Izquierda</SelectItem>
                <SelectItem value="center">Centro</SelectItem>
                <SelectItem value="right">Derecha</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="editor-font-size">Tamaño (px)</Label>
            <Input
              id="editor-font-size"
              type="number"
              min={8}
              max={96}
              value={asNumber(properties.fontSize) || ""}
              onChange={event =>
                set(
                  "fontSize",
                  event.target.value === ""
                    ? undefined
                    : Number(event.target.value)
                )
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="editor-color">Color hexadecimal</Label>
            <Input
              id="editor-color"
              inputMode="text"
              placeholder="#102a5c"
              value={asText(properties.color)}
              onChange={event => set("color", event.target.value)}
            />
          </div>
        </div>
      </div>
    );
  }

  if (type === "image") {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="editor-image-url">URL de imagen</Label>
          <Input
            id="editor-image-url"
            type="url"
            value={asText(properties.imageUrl)}
            onChange={event => set("imageUrl", event.target.value)}
            placeholder="https://… o /manus-storage/…"
            maxLength={2000}
          />
          <p className="text-xs text-slate-500">
            Solo HTTPS, HTTP o rutas locales. Los scripts y protocolos inseguros
            se rechazan.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="editor-image-alt">Texto alternativo</Label>
          <Input
            id="editor-image-alt"
            value={asText(properties.imageAlt)}
            onChange={event => set("imageAlt", event.target.value)}
            maxLength={240}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="editor-image-fit">Ajuste</Label>
            <Select
              value={properties.objectFit === "contain" ? "contain" : "cover"}
              onValueChange={value => set("objectFit", value)}
            >
              <SelectTrigger id="editor-image-fit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cover">Cubrir</SelectItem>
                <SelectItem value="contain">Contener</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="editor-image-width">Ancho (%)</Label>
            <Input
              id="editor-image-width"
              type="number"
              min={10}
              max={100}
              value={asNumber(properties.width, 100)}
              onChange={event => set("width", Number(event.target.value))}
            />
          </div>
        </div>
      </div>
    );
  }

  if (type === "button") {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="editor-button-label">Texto del botón</Label>
          <Input
            id="editor-button-label"
            value={asText(properties.label)}
            onChange={event => set("label", event.target.value)}
            maxLength={120}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="editor-button-href">Destino</Label>
          <Input
            id="editor-button-href"
            value={asText(properties.href)}
            onChange={event => set("href", event.target.value)}
            maxLength={2000}
            placeholder="#contacto o /empresas"
          />
          <p className="text-xs text-slate-500">
            Se permiten anclas, rutas del sitio, HTTPS, teléfono y correo.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="editor-button-variant">Estilo</Label>
          <Select
            value={
              properties.variant === "pink" ||
              properties.variant === "light" ||
              properties.variant === "outline"
                ? properties.variant
                : "coral"
            }
            onValueChange={value => set("variant", value)}
          >
            <SelectTrigger id="editor-button-variant">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="coral">Coral</SelectItem>
              <SelectItem value="pink">Rosa</SelectItem>
              <SelectItem value="light">Claro</SelectItem>
              <SelectItem value="outline">Contorno</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="editor-section-color">Color de fondo</Label>
        <Input
          id="editor-section-color"
          placeholder="#fffaf4"
          value={asText(properties.backgroundColor)}
          onChange={event => set("backgroundColor", event.target.value)}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="editor-section-top">Padding superior (px)</Label>
          <Input
            id="editor-section-top"
            type="number"
            min={0}
            max={240}
            value={asNumber(properties.paddingTop) || ""}
            onChange={event =>
              set(
                "paddingTop",
                event.target.value === ""
                  ? undefined
                  : Number(event.target.value)
              )
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="editor-section-bottom">Padding inferior (px)</Label>
          <Input
            id="editor-section-bottom"
            type="number"
            min={0}
            max={240}
            value={asNumber(properties.paddingBottom) || ""}
            onChange={event =>
              set(
                "paddingBottom",
                event.target.value === ""
                  ? undefined
                  : Number(event.target.value)
              )
            }
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="editor-section-radius">Radio (px)</Label>
        <Input
          id="editor-section-radius"
          type="number"
          min={0}
          max={96}
          value={asNumber(properties.radius) || ""}
          onChange={event =>
            set(
              "radius",
              event.target.value === "" ? undefined : Number(event.target.value)
            )
          }
        />
      </div>
    </div>
  );
}

export default function VisualPageEditor({
  onDirtyChange,
}: {
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const [pageSlug, setPageSlug] = useState<PageSlug>("home");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftProperties, setDraftProperties] =
    useState<PageComponentProperties>({});
  const [draftVisible, setDraftVisible] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [pendingSelection, setPendingSelection] = useState<string | null>(null);
  const [pendingPage, setPendingPage] = useState<PageSlug | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EditorRow | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<HistoryRow | null>(null);

  const utils = trpc.useUtils();
  const contentQuery = trpc.pages.getContent.useQuery({ pageSlug });
  const rows = (contentQuery.data ?? []) as unknown as EditorRow[];
  const selected = rows.find(row => row.componentId === selectedId) ?? null;
  const historyQuery = trpc.pages.getVersionHistory.useQuery(
    { pageSlug, componentId: selectedId ?? undefined },
    { enabled: historyOpen && Boolean(selectedId) }
  );
  const selectedProperties =
    selectedId === selected?.componentId
      ? draftProperties
      : asProperties(selected?.properties);

  useEffect(() => {
    if (!selectedId && rows[0]) setSelectedId(rows[0].componentId);
    if (selectedId && !rows.some(row => row.componentId === selectedId))
      setSelectedId(rows[0]?.componentId ?? null);
  }, [rows, selectedId]);

  useEffect(() => {
    if (!selected || dirty) return;
    setDraftProperties(asProperties(selected.properties));
    setDraftVisible(selected.isVisible);
  }, [selected, dirty]);

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  const visibleRows = useMemo(
    () => [...rows].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
    [rows]
  );
  const updateMutation = trpc.pages.updateComponentProperties.useMutation({
    onSuccess: () => {
      setDirty(false);
      void utils.pages.getContent.invalidate({ pageSlug });
      toast.success("Borrador guardado");
    },
    onError: error =>
      toast.error(error.message || "No se pudo guardar el borrador"),
  });
  const reorderMutation = trpc.pages.reorderComponents.useMutation({
    onSuccess: () => {
      void utils.pages.getContent.invalidate({ pageSlug });
      toast.success("Orden actualizado en el borrador");
    },
    onError: error => toast.error(error.message || "No se pudo reordenar"),
  });
  const duplicateMutation = trpc.pages.duplicateComponent.useMutation({
    onSuccess: created => {
      void utils.pages.getContent.invalidate({ pageSlug });
      setSelectedId(created.componentId);
      toast.success("Componente duplicado como borrador");
    },
    onError: error => toast.error(error.message || "No se pudo duplicar"),
  });
  const deleteMutation = trpc.pages.deleteComponent.useMutation({
    onSuccess: () => {
      setDeleteTarget(null);
      setSelectedId(null);
      void utils.pages.getContent.invalidate({ pageSlug });
      toast.success("Componente ocultado del borrador");
    },
    onError: error => toast.error(error.message || "No se pudo ocultar"),
  });
  const publishMutation = trpc.pages.publishPage.useMutation({
    onSuccess: result => {
      void utils.pages.getContent.invalidate({ pageSlug });
      toast.success(`Página publicada · ${result.componentCount} componentes`);
    },
    onError: error => toast.error(error.message || "No se pudo publicar"),
  });
  const restoreMutation = trpc.pages.restoreVersion.useMutation({
    onSuccess: () => {
      setRestoreTarget(null);
      setDirty(false);
      void utils.pages.getContent.invalidate({ pageSlug });
      void utils.pages.getVersionHistory.invalidate({
        pageSlug,
        componentId: selectedId ?? undefined,
      });
      toast.success("Versión restaurada en el borrador");
    },
    onError: error => toast.error(error.message || "No se pudo restaurar"),
  });

  const selectComponent = (componentId: string) => {
    if (dirty) {
      setPendingSelection(componentId);
      return;
    }
    setSelectedId(componentId);
    setHistoryOpen(false);
  };

  const selectPage = (nextPage: PageSlug) => {
    if (nextPage === pageSlug) return;
    if (dirty) {
      setPendingPage(nextPage);
      return;
    }
    setPageSlug(nextPage);
    setSelectedId(null);
    setHistoryOpen(false);
  };

  const discardAnd = (action: () => void) => {
    setDirty(false);
    setPendingSelection(null);
    setPendingPage(null);
    action();
  };

  const saveDraft = () => {
    if (!selected) return;
    updateMutation.mutate({
      pageSlug,
      componentId: selected.componentId,
      properties: draftProperties,
      isVisible: draftVisible,
    });
  };

  const moveSelected = (direction: -1 | 1) => {
    if (!selected || dirty) return;
    const index = visibleRows.findIndex(
      row => row.componentId === selected.componentId
    );
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= visibleRows.length)
      return;
    const next = [...visibleRows];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    reorderMutation.mutate({
      pageSlug,
      orders: next.map((row, order) => ({
        componentId: row.componentId,
        newOrder: order * 10,
      })),
    });
  };

  if (contentQuery.isLoading)
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2
          className="h-7 w-7 animate-spin text-[#246bce]"
          aria-label="Cargando editor"
        />
      </div>
    );
  if (contentQuery.isError)
    return (
      <Card>
        <CardHeader>
          <CardTitle>No se pudo cargar el editor</CardTitle>
          <CardDescription>{contentQuery.error.message}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => contentQuery.refetch()}>Reintentar</Button>
        </CardContent>
      </Card>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#e7f0ff] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#246bce]">
            <WandSparkles className="h-3.5 w-3.5" aria-hidden="true" /> Live
            Editor seguro
          </div>
          <h1 className="text-3xl font-black tracking-tight text-[#102a5c]">
            Editar páginas públicas
          </h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">
            Seleccioná un componente, ajustá su contenido y publicá cuando hayas
            revisado el resultado. Los cambios se guardan como borrador hasta
            que los confirmes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              window.open(
                pageSlug === "home" ? "/" : "/empresas",
                "_blank",
                "noopener,noreferrer"
              )
            }
          >
            <ExternalLink className="mr-2 h-4 w-4" /> Ver publicada
          </Button>
          <Button
            disabled={dirty || publishMutation.isPending || rows.length === 0}
            onClick={() => publishMutation.mutate({ pageSlug })}
          >
            <Save className="mr-2 h-4 w-4" />
            {publishMutation.isPending ? "Publicando…" : "Publicar página"}
          </Button>
        </div>
      </div>

      <Card className="border-[#cbd9e8] shadow-sm">
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[#0f3460] p-2 text-[#f6c85f]">
              <Layers3 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold text-[#102a5c]">Elegí una landing</p>
              <p className="text-sm text-muted-foreground">
                El editor trabaja solo sobre Home y Empresas.
              </p>
            </div>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button
              variant={pageSlug === "home" ? "default" : "outline"}
              className="flex-1 sm:flex-none"
              onClick={() => selectPage("home")}
            >
              Inicio
            </Button>
            <Button
              variant={pageSlug === "empresas" ? "default" : "outline"}
              className="flex-1 sm:flex-none"
              onClick={() => selectPage("empresas")}
            >
              Empresas
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(15rem,19rem)_minmax(0,1fr)_minmax(19rem,24rem)]">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="border-b bg-slate-50 pb-4">
            <CardTitle className="flex items-center justify-between text-base">
              Componentes{" "}
              <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-500">
                {visibleRows.length}
              </span>
            </CardTitle>
            <CardDescription>
              Ordená con las flechas. La eliminación es reversible mediante
              historial.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2">
            <div className="max-h-[38rem] space-y-1 overflow-y-auto pr-1">
              {visibleRows.map((row, index) => (
                <div
                  key={row.componentId}
                  className={`flex items-center gap-1 rounded-xl p-1 ${selectedId === row.componentId ? "bg-[#eef5ff]" : "hover:bg-slate-50"}`}
                >
                  <button
                    type="button"
                    onClick={() => selectComponent(row.componentId)}
                    className="min-w-0 flex-1 rounded-lg px-2 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246bce]"
                  >
                    <span className="block truncate text-sm font-semibold text-[#102a5c]">
                      {row.label}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {row.section} ·{" "}
                      {TYPE_LABELS[asComponentType(row.componentType)]}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-[#246bce] disabled:opacity-30"
                    onClick={() => moveSelected(-1)}
                    disabled={
                      row.componentId !== selectedId ||
                      index === 0 ||
                      dirty ||
                      reorderMutation.isPending
                    }
                    aria-label={`Subir ${row.label}`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-[#246bce] disabled:opacity-30"
                    onClick={() => moveSelected(1)}
                    disabled={
                      row.componentId !== selectedId ||
                      index === visibleRows.length - 1 ||
                      dirty ||
                      reorderMutation.isPending
                    }
                    aria-label={`Bajar ${row.label}`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {visibleRows.length === 0 && (
                <div className="p-5 text-center text-sm text-slate-500">
                  No hay componentes disponibles.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 overflow-hidden border-[#cbd9e8] bg-[#f4f8fd]">
          <CardHeader className="flex-row items-center justify-between border-b bg-white pb-4">
            <div>
              <CardTitle className="text-base">Canvas visual</CardTitle>
              <CardDescription>
                Vista segura del borrador actual
              </CardDescription>
            </div>
            <div className="flex items-center gap-1 rounded-lg border bg-slate-50 p-1 text-slate-500">
              <Monitor className="h-4 w-4" aria-hidden="true" />
              <Smartphone className="h-4 w-4" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent className="min-h-[26rem] space-y-3 overflow-y-auto p-4 sm:p-6">
            {visibleRows.map(row => (
              <PreviewComponent
                key={row.componentId}
                row={row}
                properties={
                  row.componentId === selectedId
                    ? selectedProperties
                    : asProperties(row.properties)
                }
                selected={row.componentId === selectedId}
                onSelect={() => selectComponent(row.componentId)}
              />
            ))}
            <div className="rounded-xl border border-dashed border-[#8ab4ee] bg-[#eef5ff] p-4 text-center text-xs text-[#246bce]">
              <Plus className="mx-auto mb-1 h-4 w-4" aria-hidden="true" />
              Los componentes nuevos se habilitan desde el catálogo controlado
              del producto.
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="border-b bg-slate-50 pb-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-base">Propiedades</CardTitle>
                <CardDescription>
                  {selected?.label ?? "Seleccioná un componente"}
                </CardDescription>
              </div>
              {selected && (
                <span className="rounded-full bg-[#e7f0ff] px-2 py-1 text-[0.68rem] font-bold text-[#246bce]">
                  {TYPE_LABELS[asComponentType(selected.componentType)]}
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-5 p-4">
            {selected ? (
              <>
                <PropertyEditor
                  row={selected}
                  properties={draftProperties}
                  onChange={next => {
                    setDraftProperties(next);
                    setDirty(true);
                  }}
                />
                <div className="flex items-center justify-between rounded-xl border bg-slate-50 p-3">
                  <div>
                    <Label htmlFor="editor-visible" className="font-semibold">
                      Visible en el borrador
                    </Label>
                    <p className="text-xs text-slate-500">
                      Requiere publicar para verse en la landing.
                    </p>
                  </div>
                  <Switch
                    id="editor-visible"
                    checked={draftVisible}
                    onCheckedChange={value => {
                      setDraftVisible(value);
                      setDirty(true);
                    }}
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    className="flex-1"
                    onClick={saveDraft}
                    disabled={!dirty || updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Guardar borrador
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (!selected) return;
                      setDraftProperties(asProperties(selected.properties));
                      setDraftVisible(selected.isVisible);
                      setDirty(false);
                    }}
                    disabled={!dirty}
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Descartar
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    variant="outline"
                    onClick={() =>
                      duplicateMutation.mutate({
                        pageSlug,
                        componentId: selected.componentId,
                      })
                    }
                    disabled={duplicateMutation.isPending}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Duplicar
                  </Button>
                  <Button
                    variant="outline"
                    className="text-rose-600 hover:text-rose-700"
                    onClick={() => setDeleteTarget(selected)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Ocultar
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => setHistoryOpen(open => !open)}
                >
                  <History className="mr-2 h-4 w-4" />
                  {historyOpen
                    ? "Ocultar historial"
                    : "Ver historial y restaurar"}
                </Button>
                {historyOpen && (
                  <div className="space-y-2 rounded-xl border bg-slate-50 p-3">
                    {historyQuery.isLoading ? (
                      <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#246bce]" />
                    ) : historyQuery.data?.length ? (
                      historyQuery.data.map(version => (
                        <div
                          key={version.id}
                          className="flex items-start justify-between gap-2 rounded-lg bg-white p-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-700">
                              {version.action === "restore"
                                ? "Restauración"
                                : version.action === "delete"
                                  ? "Ocultación"
                                  : version.action === "reorder"
                                    ? "Reordenamiento"
                                    : "Edición"}
                            </p>
                            <p className="truncate text-slate-500">
                              {new Date(version.changedAt).toLocaleString(
                                "es-AR"
                              )}{" "}
                              · {version.changeReason || "Sin motivo"}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setRestoreTarget(version as HistoryRow)
                            }
                            disabled={restoreMutation.isPending}
                          >
                            Restaurar
                          </Button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">
                        Todavía no hay versiones guardadas.
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-xl border border-dashed p-5 text-center text-sm text-slate-500">
                Seleccioná un componente del canvas o de la lista.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-[#cbd9e8] bg-[#fbfdff]">
        <CardContent className="flex items-start gap-3 p-4 text-sm text-slate-600">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#246bce]"
            aria-hidden="true"
          />
          <p>
            <strong className="text-[#102a5c]">Flujo recomendado:</strong>{" "}
            guardar borrador, revisar la vista publicada en otra pestaña y
            publicar solo cuando todo esté listo. El servidor valida campos,
            URLs y estilos; no se admite HTML, JavaScript ni CSS arbitrario.
          </p>
        </CardContent>
      </Card>

      <ConfirmActionDialog
        open={pendingSelection !== null}
        onOpenChange={open => {
          if (!open) setPendingSelection(null);
        }}
        title="Cambios sin guardar"
        description="Si cambiás de componente ahora, perderás el borrador local de este componente."
        confirmLabel="Descartar y cambiar"
        onConfirm={() => {
          const target = pendingSelection;
          discardAnd(() => {
            if (target) setSelectedId(target);
          });
        }}
      />
      <ConfirmActionDialog
        open={pendingPage !== null}
        onOpenChange={open => {
          if (!open) setPendingPage(null);
        }}
        title="Cambios sin guardar"
        description="Si cambiás de página ahora, perderás el borrador local de este componente."
        confirmLabel="Descartar y cambiar"
        onConfirm={() => {
          const target = pendingPage;
          discardAnd(() => {
            if (target) {
              setPageSlug(target);
              setSelectedId(null);
              setHistoryOpen(false);
            }
          });
        }}
      />
      <ConfirmActionDialog
        open={deleteTarget !== null}
        onOpenChange={open => {
          if (!open) setDeleteTarget(null);
        }}
        title="Ocultar componente"
        description="El componente se quitará del borrador y dejará de publicarse cuando confirmes la próxima publicación. El historial conservará la operación."
        confirmLabel="Ocultar componente"
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget)
            deleteMutation.mutate({
              pageSlug,
              componentId: deleteTarget.componentId,
            });
        }}
      />
      <ConfirmActionDialog
        open={restoreTarget !== null}
        onOpenChange={open => {
          if (!open) setRestoreTarget(null);
        }}
        title="Restaurar versión"
        description="La versión seleccionada reemplazará el contenido actual del borrador. Luego deberás guardar/publicar según corresponda."
        confirmLabel="Restaurar versión"
        isPending={restoreMutation.isPending}
        onConfirm={() => {
          if (restoreTarget && selected)
            restoreMutation.mutate({
              pageSlug,
              componentId: selected.componentId,
              versionId: restoreTarget.id,
            });
        }}
      />
    </div>
  );
}
