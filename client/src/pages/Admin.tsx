import { useCallback, useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import ContentManagement from "@/components/ContentManagement";
import VisualPageEditor from "@/components/VisualPageEditor";
import UserManagement from "@/components/UserManagement";
import { ImageUpload } from "@/components/ImageUpload";
import ConfirmActionDialog from "@/components/ConfirmActionDialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LayoutDashboard,
  MapPin,
  MessageSquare,
  MessageCircle,
  Star,
  HelpCircle,
  Users,
  TrendingUp,
  CheckCircle,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Image as ImageIcon,
  Settings as SettingsIcon,
  Phone,
  Clock,
  BarChart3,
  Mail,
  Copy,
  X,
  Download,
  Menu,
  LogOut,
  ChevronLeft,
  ChevronRight,
  WandSparkles,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { Shield } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Navigation items for admin
function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadContactsCsv(contacts: Array<Record<string, any>>): void {
  const headers = [
    "ID",
    "Nombre",
    "Email",
    "Teléfono",
    "Tipo",
    "Empresa",
    "Empleados",
    "Edad",
    "Nivel",
    "Interés",
    "Mensaje",
    "Estado",
    "Prioridad",
    "Etiquetas",
    "Próximo seguimiento",
    "Notas",
    "Origen",
    "UTM Source",
    "UTM Medium",
    "UTM Campaign",
    "Referente",
    "Email enviado",
    "Fecha",
  ];
  const rows = contacts.map((contact) => [
    contact.id,
    contact.fullName,
    contact.email,
    contact.phone,
    contact.contactType,
    contact.companyName,
    contact.employeeCount,
    contact.age,
    contact.currentLevel,
    contact.courseInterest,
    contact.message,
    contact.status,
    contact.priority,
    contact.tags,
    contact.nextFollowUpAt
      ? new Date(contact.nextFollowUpAt).toLocaleDateString("es-AR")
      : "",
    contact.notes,
    contact.source,
    contact.utmSource,
    contact.utmMedium,
    contact.utmCampaign,
    contact.referrer,
    contact.emailSent ? "Sí" : "No",
    contact.createdAt
      ? new Date(contact.createdAt).toLocaleString("es-AR")
      : "",
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\\r\\n");
  const blob = new Blob([`\\uFEFF${csv}\\r\\n`], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `contactos_${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/contacts", icon: MessageSquare, label: "Contactos" },
  { href: "/admin/testimonials", icon: Star, label: "Testimonios" },
  { href: "/admin/chatbot", icon: HelpCircle, label: "Chatbot FAQs" },
  { href: "/admin/gallery", icon: ImageIcon, label: "Galería" },
  { href: "/admin/audit", icon: Users, label: "Auditoría" },
  {
    href: "/admin/users",
    icon: Shield,
    label: "Usuarios",
    admin: "super_admin",
  },
  { href: "/admin/settings", icon: SettingsIcon, label: "Ajustes" },
  {
    href: "/admin/content",
    icon: Pencil,
    label: "Editar Contenidos",
    admin: "super_admin",
  },
  {
    href: "/admin/editor",
    icon: WandSparkles,
    label: "Live Editor",
    admin: "super_admin",
  },
  { href: "/admin/ai-doctor", icon: TrendingUp, label: "AI Doctor" },
];

function formatVitalValue(metricName: string, value: number) {
  return metricName === "CLS" ? value.toFixed(3) : `${Math.round(value)} ms`;
}

function vitalRatingLabel(rating: string) {
  if (rating === "good") return "Bueno";
  if (rating === "needs-improvement") return "A mejorar";
  return "Deficiente";
}

function vitalRatingClass(rating: string) {
  if (rating === "low-sample") return "bg-slate-100 text-slate-600";
  if (rating === "good") return "bg-emerald-100 text-emerald-700";
  if (rating === "needs-improvement") return "bg-amber-100 text-amber-700";
  return "bg-rose-100 text-rose-700";
}

function PerformanceOverview() {
  const {
    data: summary,
    isLoading,
    isError,
  } = trpc.metrics.getPerformanceSummary.useQuery(
    { days: 30 },
    { staleTime: 60 * 1000, gcTime: 10 * 60 * 1000 },
  );
  const preferredMetrics = ["LCP", "INP", "CLS", "FCP", "TTFB"];
  const orderedSummary = [...(summary ?? [])].sort((a, b) => {
    const metricOrder =
      preferredMetrics.indexOf(a.metricName) -
      preferredMetrics.indexOf(b.metricName);
    return metricOrder || a.pagePath.localeCompare(b.pagePath);
  });

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-semibold">
              Rendimiento real de usuarios
            </CardTitle>
            <CardDescription>
              Web Vitals de las landings · últimos 30 días
            </CardDescription>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Datos anónimos
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Cargando métricas…
          </div>
        ) : isError ? (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            No se pudieron cargar las métricas de rendimiento.
          </p>
        ) : orderedSummary.length === 0 ? (
          <p className="rounded-xl bg-muted/40 p-4 text-sm text-muted-foreground">
            Todavía no hay suficientes visitas con Web Vitals registrados. El
            panel se completará automáticamente con el tráfico real.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {orderedSummary.slice(0, 9).map((item) => {
              const goodShare = item.samples
                ? Math.round((item.goodSamples / item.samples) * 100)
                : 0;
              const lowSample = item.samples < 5;
              const rating = lowSample
                ? "low-sample"
                : item.poorSamples > 0 && goodShare < 75
                  ? "poor"
                  : goodShare >= 75
                    ? "good"
                    : "needs-improvement";
              const ratingLabel = lowSample
                ? "Pocas muestras"
                : vitalRatingLabel(rating);
              const sampleNote =
                lowSample && item.metricName === "TTFB"
                  ? "Puede variar por cold start de Render/Neon."
                  : lowSample
                    ? "Esperando más tráfico para confirmar."
                    : null;
              return (
                <div
                  key={`${item.metricName}-${item.pagePath}`}
                  className="rounded-xl border bg-background p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {item.metricName}
                      </p>
                      <p className="mt-1 text-xl font-bold">
                        {formatVitalValue(item.metricName, item.p75)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-[11px] font-semibold",
                        vitalRatingClass(rating),
                      )}
                    >
                      {ratingLabel}
                    </span>
                  </div>
                  <p
                    className="mt-2 truncate text-xs text-muted-foreground"
                    title={item.pagePath}
                  >
                    {item.pagePath}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>P75 · {item.samples} muestras</span>
                    <span>
                      P95 {formatVitalValue(item.metricName, item.p95)}
                    </span>
                  </div>
                  {sampleNote ? (
                    <p className="mb-0 mt-2 text-xs leading-4 text-muted-foreground">
                      {sampleNote}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Dashboard Overview
function DashboardOverview() {
  const { user } = useAuth();
  const { data: contacts } = trpc.contacts.list.useQuery(undefined, {
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
  const { data: metrics } = trpc.metrics.getRecent.useQuery(
    { days: 7 },
    { staleTime: 30 * 1000, gcTime: 5 * 60 * 1000 },
  );
  const { data: leadInsights } = trpc.metrics.getLeadInsights.useQuery(
    { days: 30 },
    { staleTime: 60 * 1000, gcTime: 5 * 60 * 1000 },
  );
  const exportContactsMutation = trpc.contacts.exportAll.useMutation({
    onSuccess: (exportedContacts) => {
      downloadContactsCsv(exportedContacts);
      toast.success(`Exportados ${exportedContacts.length} contactos`);
    },
    onError: () => {
      toast.error("No se pudo exportar el CSV completo.");
    },
  });

  const stats = {
    total: contacts?.length || 0,
    nuevos: contacts?.filter((c) => c.status === "nuevo").length || 0,
    forms:
      metrics?.reduce((acc, m) => acc + (m.contactSubmissions || 0), 0) || 0,
    whatsapp:
      metrics?.reduce((acc, m) => acc + (m.whatsappClicks || 0), 0) || 0,
    phone: metrics?.reduce((acc, m) => acc + (m.phoneClicks || 0), 0) || 0,
    email: metrics?.reduce((acc, m) => acc + (m.emailClicks || 0), 0) || 0,
    maps: metrics?.reduce((acc, m) => acc + (m.mapClicks || 0), 0) || 0,
  };

  const statCards = [
    {
      label: "Total Contactos",
      value: stats.total,
      icon: Users,
      gradient: "from-blue-500 to-blue-600",
      light: "bg-blue-50 text-blue-600",
    },
    {
      label: "Nuevos / Sin atender",
      value: stats.nuevos,
      icon: MessageSquare,
      gradient: "from-amber-500 to-orange-500",
      light: "bg-amber-50 text-amber-600",
    },
    {
      label: "Formularios",
      value: stats.forms,
      icon: CheckCircle,
      gradient: "from-violet-500 to-purple-600",
      light: "bg-violet-50 text-violet-600",
    },
    {
      label: "Clics WhatsApp",
      value: stats.whatsapp,
      icon: MessageCircle,
      gradient: "from-green-500 to-emerald-600",
      light: "bg-green-50 text-green-600",
    },
    {
      label: "Llamadas",
      value: stats.phone,
      icon: Phone,
      gradient: "from-cyan-500 to-sky-600",
      light: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Email",
      value: stats.email,
      icon: Mail,
      gradient: "from-indigo-500 to-blue-600",
      light: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Aperturas de Maps",
      value: stats.maps,
      icon: MapPin,
      gradient: "from-rose-500 to-pink-600",
      light: "bg-rose-50 text-rose-600",
    },
  ];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {greeting}, {user?.name?.split(" ")[0] || "Admin"} 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {new Date().toLocaleDateString("es-AR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          className="hidden md:flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground border rounded-xl px-4 py-2 hover:border-primary/30 transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
          Ver sitio
        </a>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {statCards.map((s, i) => (
          <div
            key={i}
            className="bg-card rounded-2xl border shadow-sm p-5 hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">
                {s.label}
              </p>
              <div className={cn("p-2 rounded-xl", s.light)}>
                <s.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold tracking-tight">{s.value}</p>
            <div
              className={cn(
                "mt-3 h-1 rounded-full bg-gradient-to-r opacity-60 group-hover:opacity-100 transition-opacity",
                s.gradient,
              )}
            />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Vistas de página
            </CardTitle>
            <CardDescription>Últimos 7 días</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={metrics || []}
                margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  className="stroke-muted"
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) =>
                    new Date(d).toLocaleDateString("es-AR", {
                      day: "numeric",
                      month: "short",
                    })
                  }
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  dy={8}
                />
                <YAxis fontSize={11} tickLine={false} axisLine={false} />
                <RechartsTooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
                    fontSize: "13px",
                  }}
                  labelFormatter={(d) =>
                    new Date(d).toLocaleDateString("es-AR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })
                  }
                />
                <Area
                  type="monotone"
                  dataKey="pageViews"
                  name="Vistas"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorViews)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Actividad de contactos
            </CardTitle>
            <CardDescription>
              Formularios y canales de contacto · últimos 7 días
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={metrics || []}
                margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  className="stroke-muted"
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) =>
                    new Date(d).toLocaleDateString("es-AR", {
                      day: "numeric",
                      month: "short",
                    })
                  }
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  dy={8}
                />
                <YAxis fontSize={11} tickLine={false} axisLine={false} />
                <RechartsTooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
                    fontSize: "13px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="contactSubmissions"
                  name="Formularios"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="whatsappClicks"
                  name="WhatsApp"
                  stroke="#22c55e"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="phoneClicks"
                  name="Llamadas"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  activeDot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="mapClicks"
                  name="Maps"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <PerformanceOverview />

      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <BarChart3 className="h-4 w-4 text-primary" />
            Consultas reales
          </CardTitle>
          <CardDescription>
            Origen, cursos pedidos y horarios con más actividad · últimos 30
            días
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Origen",
              icon: MessageCircle,
              rows: leadInsights?.bySource || [],
              empty: "Sin origen todavía",
            },
            {
              title: "Curso más pedido",
              icon: Star,
              rows: leadInsights?.byCourse || [],
              empty: "Sin cursos todavía",
            },
            {
              title: "Horarios",
              icon: Clock,
              rows: leadInsights?.byHour || [],
              empty: "Sin horarios todavía",
            },
          ].map(({ title, icon: Icon, rows, empty }) => (
            <div key={title} className="rounded-2xl border bg-muted/20 p-4">
              <div className="mb-3 flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <p className="m-0 text-sm font-semibold">{title}</p>
              </div>
              {rows.length ? (
                <div className="space-y-2">
                  {rows.slice(0, 5).map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="truncate text-muted-foreground">
                        {row.label}
                      </span>
                      <span className="rounded-full bg-background px-2 py-0.5 font-semibold">
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="m-0 text-sm text-muted-foreground">{empty}</p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Quick actions + info */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Acciones rápidas
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                href: "/admin/contacts",
                icon: MessageSquare,
                label: "Contactos",
                count: stats.nuevos,
                badge: stats.nuevos > 0,
              },
              {
                href: "/admin/testimonials",
                icon: Star,
                label: "Testimonios",
                count: 0,
                badge: false,
              },
              {
                href: "/admin/gallery",
                icon: ImageIcon,
                label: "Galería",
                count: 0,
                badge: false,
              },
              {
                href: "/admin/settings",
                icon: SettingsIcon,
                label: "Ajustes",
                count: 0,
                badge: false,
              },
            ].map(({ href, icon: Icon, label, count, badge }) => (
              <a
                key={href}
                href={href}
                className="relative flex flex-col items-center justify-center gap-2 p-5 rounded-xl border hover:border-primary/40 hover:bg-primary/5 transition-all group"
              >
                {badge && (
                  <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
                    {count}
                  </span>
                )}
                <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <span className="text-sm font-medium">{label}</span>
              </a>
            ))}
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Exportar datos
            </CardTitle>
            <CardDescription>Descargá tus datos en CSV</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start"
              disabled={exportContactsMutation.isPending}
              onClick={() => {
                exportContactsMutation.mutate(undefined);
              }}
            >
              {exportContactsMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-blue-500" />
              ) : (
                <Download className="mr-2 h-4 w-4 text-blue-500" />
              )}
              Exportar todos los contactos CSV
            </Button>
            <p className="m-0 text-xs leading-5 text-muted-foreground">
              Incluye estado, origen, curso, notas y datos de seguimiento.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Contacts Management
function ContactsManagement() {
  const [filters, setFilters] = useState<{
    status?:
      | "nuevo"
      | "contactado"
      | "en_proceso"
      | "cerrado"
      | "no_interesado";
    contactType?: "individual" | "empresa";
    search?: string;
  }>({});
  const [page, setPage] = useState(1);
  const pageSize = 25;
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [_editingContact, setEditingContact] = useState<any>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [contactToDelete, setContactToDelete] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const {
    data: contactsPage,
    isLoading,
    isFetching,
  } = trpc.contacts.listPage.useQuery(
    {
      ...filters,
      page,
      pageSize,
      sortBy: "createdAt",
      sortDirection: "desc",
    },
    { staleTime: 30 * 1000, gcTime: 5 * 60 * 1000 },
  );
  const contacts = contactsPage?.items ?? [];
  const totalItems = contactsPage?.totalItems ?? 0;
  const totalPages = Math.max(contactsPage?.totalPages ?? 0, 1);
  const firstItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  useEffect(() => {
    if (contactsPage && page > totalPages) {
      setPage(totalPages);
    }
  }, [contactsPage, page, totalPages]);

  const updateFilters = (nextFilters: typeof filters) => {
    setFilters(nextFilters);
    setPage(1);
  };
  const updateStatusMutation = trpc.contacts.update.useMutation({
    onSuccess: () => {
      toast.success("Estado actualizado");
      utils.contacts.list.invalidate();
      utils.contacts.listPage.invalidate();
    },
  });
  const updateContactMutation = trpc.contacts.update.useMutation({
    onSuccess: () => {
      toast.success("Contacto actualizado");
      setIsEditDialogOpen(false);
      setEditingContact(null);
      utils.contacts.list.invalidate();
      utils.contacts.listPage.invalidate();
    },
    onError: () => {
      toast.error("Error al actualizar contacto");
    },
  });
  const deleteMutation = trpc.contacts.delete.useMutation({
    onSuccess: () => {
      toast.success("Contacto eliminado");
      utils.contacts.list.invalidate();
      utils.contacts.listPage.invalidate();
    },
  });

  const handleEditContact = (contact: any) => {
    setEditingContact(contact);
    setEditFormData({
      id: contact.id,
      fullName: contact.fullName,
      email: contact.email,
      phone: contact.phone || "",
      age: contact.age || "",
      currentLevel: contact.currentLevel || "",
      courseInterest: contact.courseInterest || "",
      message: contact.message || "",
      companyName: contact.companyName || "",
      employeeCount: contact.employeeCount || "",
      status: contact.status,
      priority: contact.priority || "normal",
      tags: contact.tags || "",
      nextFollowUpAt: contact.nextFollowUpAt
        ? new Date(contact.nextFollowUpAt).toISOString().slice(0, 10)
        : "",
      notes: contact.notes || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleSaveContact = () => {
    updateContactMutation.mutate({
      ...editFormData,
      nextFollowUpAt: editFormData.nextFollowUpAt
        ? new Date(`${editFormData.nextFollowUpAt}T12:00:00`)
        : null,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Contactos</h1>
        <p className="text-muted-foreground">
          Gestiona los mensajes recibidos del formulario de contacto.
        </p>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b pb-6">
          <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
            <div className="flex flex-wrap gap-2">
              <Select
                value={filters.status || "all"}
                onValueChange={(v) =>
                  updateFilters({
                    ...filters,
                    status: v === "all" ? undefined : (v as any),
                  })
                }
              >
                <SelectTrigger className="w-full bg-background sm:w-[160px]">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="nuevo">Nuevo</SelectItem>
                  <SelectItem value="contactado">Contactado</SelectItem>
                  <SelectItem value="en_proceso">En proceso</SelectItem>
                  <SelectItem value="cerrado">Cerrado</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={filters.contactType || "all"}
                onValueChange={(v) =>
                  updateFilters({
                    ...filters,
                    contactType: v === "all" ? undefined : (v as any),
                  })
                }
              >
                <SelectTrigger className="w-full bg-background sm:w-[140px]">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="empresa">Empresa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
              <div className="relative w-full md:w-72">
                <Input
                  placeholder="Buscar por nombre o email..."
                  value={filters.search || ""}
                  onChange={(e) =>
                    updateFilters({ ...filters, search: e.target.value })
                  }
                  className="bg-background pl-9"
                />
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
              <Button
                variant="outline"
                className="w-full shrink-0 sm:w-auto"
                disabled={!contacts.length || isFetching}
                onClick={() => {
                  if (!contacts.length) return;
                  downloadContactsCsv(contacts);
                  toast.success(
                    `Exportada la página actual (${contacts.length} contactos)`,
                  );
                }}
              >
                <Download className="mr-2 h-4 w-4" /> CSV de página
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/20">
              <TableRow>
                <TableHead className="pl-6">Nombre y Contacto</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Origen</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Seguimiento</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right pr-6">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-20">
                    <div className="flex flex-col items-center gap-3">
                      <MessageSquare className="w-12 h-12 text-muted-foreground/20" />
                      <p className="text-lg font-medium text-muted-foreground">
                        No hay contactos registrados
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                contacts?.map((contact) => (
                  <TableRow
                    key={contact.id}
                    className="hover:bg-muted/5 transition-colors"
                  >
                    <TableCell className="pl-6">
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">
                          {contact.fullName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {contact.email}
                        </span>
                        {contact.phone && (
                          <span className="text-[10px] text-muted-foreground/70">
                            {contact.phone}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                          contact.contactType === "empresa"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-blue-100 text-blue-700",
                        )}
                      >
                        {contact.contactType === "empresa"
                          ? "Empresa"
                          : "Individual"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium capitalize">
                          {contact.source || "Directo"}
                        </span>
                        {contact.utmCampaign && (
                          <span className="text-[10px] text-muted-foreground">
                            Camp: {contact.utmCampaign}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={contact.status}
                        onValueChange={(value) =>
                          updateStatusMutation.mutate({
                            id: contact.id,
                            status: value as any,
                          })
                        }
                      >
                        <SelectTrigger
                          className={cn(
                            "h-9 w-[140px] max-w-full rounded-lg text-xs font-medium transition-all",
                            contact.status === "nuevo" &&
                              "border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100",
                            contact.status === "contactado" &&
                              "border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100",
                            contact.status === "cerrado" &&
                              "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100",
                            contact.status === "en_proceso" &&
                              "border-purple-200 text-purple-700 bg-purple-50 hover:bg-purple-100",
                          )}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="nuevo">Nuevo</SelectItem>
                          <SelectItem value="contactado">Contactado</SelectItem>
                          <SelectItem value="en_proceso">En proceso</SelectItem>
                          <SelectItem value="cerrado">Cerrado</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex max-w-[180px] flex-col gap-1 text-xs">
                        <span
                          className={cn(
                            "w-fit rounded-full px-2 py-0.5 font-semibold uppercase tracking-wide",
                            contact.priority === "urgent" &&
                              "bg-red-100 text-red-700",
                            contact.priority === "high" &&
                              "bg-amber-100 text-amber-700",
                            contact.priority === "low" &&
                              "bg-slate-100 text-slate-600",
                            (!contact.priority ||
                              contact.priority === "normal") &&
                              "bg-blue-100 text-blue-700",
                          )}
                        >
                          {contact.priority === "urgent"
                            ? "Urgente"
                            : contact.priority === "high"
                              ? "Alta"
                              : contact.priority === "low"
                                ? "Baja"
                                : "Normal"}
                        </span>
                        {contact.nextFollowUpAt && (
                          <span className="text-muted-foreground">
                            Próx:{" "}
                            {new Date(
                              contact.nextFollowUpAt,
                            ).toLocaleDateString("es-AR")}
                          </span>
                        )}
                        {contact.tags && (
                          <span className="truncate text-muted-foreground">
                            {contact.tags}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(contact.createdAt).toLocaleDateString("es-AR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "2-digit",
                      })}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-1">
                        {contact.phone && (
                          <a
                            href={`tel:${contact.phone.replace(/\s/g, "")}`}
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-green-50 hover:text-green-600 transition-colors"
                            title="Llamar"
                          >
                            <Phone className="h-4 w-4" />
                          </a>
                        )}
                        {contact.phone && (
                          <a
                            href={`https://wa.me/${contact.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`¡Hola ${contact.fullName}! Te escribimos de NewSwindon. ¿En qué podemos ayudarte?`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-green-50 hover:text-green-600 transition-colors"
                            title="WhatsApp"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                        )}
                        <a
                          href={`mailto:${contact.email}`}
                          className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          title="Enviar email"
                        >
                          <Mail className="h-4 w-4" />
                        </a>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(contact.email);
                            toast.success("Email copiado al portapapeles");
                          }}
                          className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-slate-100 hover:text-slate-600 transition-colors"
                          title="Copiar email"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                          onClick={() => handleEditContact(contact)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setContactToDelete(contact.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 border-t pt-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite">
          {totalItems === 0
            ? "No hay resultados"
            : `Mostrando ${firstItem}-${lastItem} de ${totalItems} contactos`}
        </p>
        <div
          className="flex items-center gap-2"
          aria-label="Paginación de contactos"
        >
          <Button
            variant="outline"
            size="sm"
            aria-label="Página anterior"
            disabled={page <= 1 || isFetching}
            onClick={() =>
              setPage((currentPage) => Math.max(1, currentPage - 1))
            }
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-28 text-center" aria-live="polite">
            Página {Math.min(page, totalPages)} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            aria-label="Página siguiente"
            disabled={page >= totalPages || isFetching}
            onClick={() =>
              setPage((currentPage) => Math.min(totalPages, currentPage + 1))
            }
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Edit Contact Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Contacto</DialogTitle>
            <DialogDescription>
              Modifica los datos del contacto
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Nombre</Label>
              <Input
                value={editFormData.fullName || ""}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, fullName: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={editFormData.email || ""}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, email: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Teléfono</Label>
              <Input
                value={editFormData.phone || ""}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, phone: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Edad</Label>
              <Input
                value={editFormData.age || ""}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, age: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Nivel Actual</Label>
              <Input
                value={editFormData.currentLevel || ""}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    currentLevel: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <Label>Interés de Curso</Label>
              <Input
                value={editFormData.courseInterest || ""}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    courseInterest: e.target.value,
                  })
                }
              />
            </div>
            <div className="col-span-2">
              <Label>Mensaje</Label>
              <Textarea
                value={editFormData.message || ""}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, message: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Empresa</Label>
              <Input
                value={editFormData.companyName || ""}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    companyName: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <Label>Cantidad de Empleados</Label>
              <Input
                value={editFormData.employeeCount || ""}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    employeeCount: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <Label>Estado</Label>
              <Select
                value={editFormData.status}
                onValueChange={(v) =>
                  setEditFormData({ ...editFormData, status: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nuevo">Nuevo</SelectItem>
                  <SelectItem value="contactado">Contactado</SelectItem>
                  <SelectItem value="en_proceso">En proceso</SelectItem>
                  <SelectItem value="cerrado">Cerrado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Prioridad</Label>
              <Select
                value={editFormData.priority || "normal"}
                onValueChange={(v) =>
                  setEditFormData({ ...editFormData, priority: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baja</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Próximo seguimiento</Label>
              <Input
                type="date"
                value={editFormData.nextFollowUpAt || ""}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    nextFollowUpAt: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <Label>Etiquetas</Label>
              <Input
                placeholder="empresa, instagram, urgente"
                value={editFormData.tags || ""}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, tags: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Notas</Label>
              <Input
                value={editFormData.notes || ""}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, notes: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveContact}
              disabled={updateContactMutation.isPending}
            >
              {updateContactMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmActionDialog
        open={contactToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setContactToDelete(null);
        }}
        title="Eliminar contacto"
        description="Esta acción eliminará el contacto y su historial de seguimiento. No se puede deshacer."
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (contactToDelete === null) return;
          deleteMutation.mutate({ id: contactToDelete });
          setContactToDelete(null);
        }}
      />
    </div>
  );
}

// Testimonials Management
function TestimonialsManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<any>(null);
  const [formData, setFormData] = useState({
    authorName: "",
    authorRole: "",
    content: "",
    rating: 5,
    isActive: true,
  });
  const [testimonialToDelete, setTestimonialToDelete] = useState<number | null>(
    null,
  );

  const utils = trpc.useUtils();
  const { data: testimonials, isLoading } = trpc.testimonials.listAll.useQuery(
    undefined,
    {
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: true,
    },
  );
  const createMutation = trpc.testimonials.create.useMutation({
    onSuccess: () => {
      toast.success("Testimonio creado");
      setIsDialogOpen(false);
      resetForm();
      utils.testimonials.listAll.invalidate();
    },
    onError: (err) => {
      toast.error(err.message || "Error al crear el testimonio");
    },
  });
  const updateMutation = trpc.testimonials.update.useMutation({
    onSuccess: () => {
      toast.success("Testimonio actualizado");
      setIsDialogOpen(false);
      resetForm();
      utils.testimonials.listAll.invalidate();
    },
    onError: (err) => {
      toast.error(err.message || "Error al actualizar el testimonio");
    },
  });
  const deleteMutation = trpc.testimonials.delete.useMutation({
    onSuccess: () => {
      toast.success("Testimonio eliminado");
      utils.testimonials.listAll.invalidate();
    },
    onError: (err) => {
      toast.error(err.message || "Error al eliminar el testimonio");
    },
  });

  const resetForm = () => {
    setFormData({
      authorName: "",
      authorRole: "",
      content: "",
      rating: 5,
      isActive: true,
    });
    setEditingTestimonial(null);
  };

  const handleEdit = (testimonial: any) => {
    setEditingTestimonial(testimonial);
    setFormData({
      authorName: testimonial.authorName,
      authorRole: testimonial.authorRole || "",
      content: testimonial.content,
      rating: testimonial.rating || 5,
      isActive: testimonial.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.authorName || !formData.content) {
      toast.error("Por favor completa los campos obligatorios");
      return;
    }
    if (formData.content.length < 5) {
      toast.error("El testimonio debe tener al menos 5 caracteres");
      return;
    }
    if (editingTestimonial) {
      updateMutation.mutate({ id: editingTestimonial.id, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Testimonios</h1>
          <p className="text-muted-foreground">
            Gestiona las opiniones de tus alumnos que se muestran en la web.
          </p>
        </div>
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-sm">
              <Plus className="mr-2 h-4 w-4" />
              Agregar testimonio
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">
                {editingTestimonial ? "Editar" : "Nuevo"} Testimonio
              </DialogTitle>
              <DialogDescription>
                {editingTestimonial
                  ? "Modifica los datos del testimonio existente."
                  : "Agrega una nueva opinión para mostrar en el sitio."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-5 py-4">
              <div className="grid gap-2">
                <Label htmlFor="authorName" className="text-sm font-semibold">
                  Nombre del autor
                </Label>
                <Input
                  id="authorName"
                  value={formData.authorName}
                  onChange={(e) =>
                    setFormData({ ...formData, authorName: e.target.value })
                  }
                  placeholder="Ej: María González"
                  className="rounded-lg"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="authorRole" className="text-sm font-semibold">
                  Rol o Descripción (opcional)
                </Label>
                <Input
                  id="authorRole"
                  value={formData.authorRole}
                  onChange={(e) =>
                    setFormData({ ...formData, authorRole: e.target.value })
                  }
                  placeholder="Ej: Alumna de Nivel B2"
                  className="rounded-lg"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="content" className="text-sm font-semibold">
                  Testimonio
                </Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="Escribe aquí lo que el alumno dijo sobre la academia..."
                  rows={4}
                  className="rounded-lg resize-none"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1 grid gap-2">
                  <Label htmlFor="rating" className="text-sm font-semibold">
                    Calificación
                  </Label>
                  <Select
                    value={formData.rating.toString()}
                    onValueChange={(value) =>
                      setFormData({ ...formData, rating: parseInt(value) })
                    }
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[5, 4, 3, 2, 1].map((n) => (
                        <SelectItem key={n} value={n.toString()}>
                          {n} estrellas
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <Switch
                    id="is-active"
                    checked={formData.isActive}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, isActive: checked })
                    }
                  />
                  <Label
                    htmlFor="is-active"
                    className="text-sm font-semibold cursor-pointer"
                  >
                    Visible
                  </Label>
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="ghost"
                onClick={() => setIsDialogOpen(false)}
                className="rounded-lg"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="rounded-lg px-8"
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {editingTestimonial ? "Guardar cambios" : "Publicar testimonio"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {testimonials?.length === 0 ? (
          <Card className="col-span-full border-dashed bg-muted/20 py-20">
            <CardContent className="flex flex-col items-center gap-3">
              <Star className="h-12 w-12 text-muted-foreground/20" />
              <p className="text-lg font-medium text-muted-foreground">
                No hay testimonios registrados
              </p>
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(true)}
                className="mt-2"
              >
                Agregar el primero
              </Button>
            </CardContent>
          </Card>
        ) : (
          testimonials?.map((testimonial) => (
            <Card
              key={testimonial.id}
              className={cn(
                "group border-none shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden",
                !testimonial.isActive && "opacity-60 grayscale-[0.5]",
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <div className="flex gap-0.5 mb-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-3.5 w-3.5",
                            i < (testimonial.rating || 0)
                              ? "text-amber-400 fill-amber-400"
                              : "text-muted/30",
                          )}
                        />
                      ))}
                    </div>
                    <CardTitle className="text-base font-bold leading-tight">
                      {testimonial.authorName}
                    </CardTitle>
                    {testimonial.authorRole && (
                      <CardDescription className="text-xs font-medium text-primary/70">
                        {testimonial.authorRole}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary"
                      onClick={() => handleEdit(testimonial)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setTestimonialToDelete(testimonial.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground italic line-clamp-4">
                  "{testimonial.content}"
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span
                    className={cn(
                      "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full",
                      testimonial.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-600",
                    )}
                  >
                    {testimonial.isActive ? "Visible" : "Oculto"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      <ConfirmActionDialog
        open={testimonialToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setTestimonialToDelete(null);
        }}
        title="Eliminar testimonio"
        description="El testimonio dejará de estar disponible en el panel y no podrá recuperarse desde la interfaz."
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (testimonialToDelete === null) return;
          deleteMutation.mutate({ id: testimonialToDelete });
          setTestimonialToDelete(null);
        }}
      />
    </div>
  );
}

// Chatbot FAQs Management
function ChatbotManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<any>(null);
  const [formData, setFormData] = useState({
    question: "",
    answer: "",
    category: "",
    isActive: true,
  });
  const [faqToDelete, setFaqToDelete] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: faqs, isLoading } = trpc.chatbot.listAll.useQuery(undefined, {
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
  const createMutation = trpc.chatbot.createFaq.useMutation({
    onSuccess: () => {
      toast.success("FAQ creada");
      setIsDialogOpen(false);
      resetForm();
      utils.chatbot.listAll.invalidate();
    },
  });
  const updateMutation = trpc.chatbot.updateFaq.useMutation({
    onSuccess: () => {
      toast.success("FAQ actualizada");
      setIsDialogOpen(false);
      resetForm();
      utils.chatbot.listAll.invalidate();
    },
  });
  const deleteMutation = trpc.chatbot.deleteFaq.useMutation({
    onSuccess: () => {
      toast.success("FAQ eliminada");
      utils.chatbot.listAll.invalidate();
    },
  });

  const resetForm = () => {
    setFormData({ question: "", answer: "", category: "", isActive: true });
    setEditingFaq(null);
  };

  const handleEdit = (faq: any) => {
    setEditingFaq(faq);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      category: faq.category || "",
      isActive: faq.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.question || !formData.answer) {
      toast.error("Por favor completa los campos obligatorios");
      return;
    }
    if (formData.question.length < 5) {
      toast.error("La pregunta debe tener al menos 5 caracteres");
      return;
    }
    if (formData.answer.length < 10) {
      toast.error("La respuesta debe tener al menos 10 caracteres");
      return;
    }
    if (editingFaq) {
      updateMutation.mutate({ id: editingFaq.id, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Chatbot FAQs</h1>
          <p className="text-muted-foreground">
            Configura las preguntas frecuentes del chatbot
          </p>
        </div>
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Agregar FAQ
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingFaq ? "Editar" : "Nueva"} FAQ</DialogTitle>
              <DialogDescription>
                {editingFaq
                  ? "Modifica la pregunta frecuente"
                  : "Agrega una nueva pregunta frecuente"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="question">Pregunta</Label>
                <Input
                  id="question"
                  value={formData.question}
                  onChange={(e) =>
                    setFormData({ ...formData, question: e.target.value })
                  }
                  placeholder="Ej: ¿Cuáles son los horarios de clase?"
                />
              </div>
              <div>
                <Label htmlFor="answer">Respuesta</Label>
                <Textarea
                  id="answer"
                  value={formData.answer}
                  onChange={(e) =>
                    setFormData({ ...formData, answer: e.target.value })
                  }
                  placeholder="Escribe la respuesta..."
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="category">Categoría (opcional)</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cursos">Cursos</SelectItem>
                    <SelectItem value="horarios">Horarios</SelectItem>
                    <SelectItem value="precios">Precios</SelectItem>
                    <SelectItem value="examenes">Exámenes</SelectItem>
                    <SelectItem value="empresas">Empresas</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isActive: checked })
                  }
                />
                <Label>Activa (usada por el chatbot)</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {editingFaq ? "Guardar cambios" : "Crear FAQ"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pregunta</TableHead>
                <TableHead>Respuesta</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {faqs?.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No hay FAQs configuradas. Agrega la primera.
                  </TableCell>
                </TableRow>
              ) : (
                faqs?.map((faq) => (
                  <TableRow
                    key={faq.id}
                    className={cn(!faq.isActive && "opacity-60")}
                  >
                    <TableCell className="font-medium max-w-[200px] truncate">
                      {faq.question}
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      {faq.answer}
                    </TableCell>
                    <TableCell>
                      {faq.category && (
                        <span className="px-2 py-1 rounded-full text-xs bg-primary/10 text-primary">
                          {faq.category}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "px-2 py-1 rounded-full text-xs",
                          faq.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800",
                        )}
                      >
                        {faq.isActive ? "Activa" : "Inactiva"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(faq)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setFaqToDelete(faq.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <ConfirmActionDialog
        open={faqToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setFaqToDelete(null);
        }}
        title="Eliminar FAQ"
        description="La pregunta y su respuesta se eliminarán de las FAQs disponibles para el chatbot."
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (faqToDelete === null) return;
          deleteMutation.mutate({ id: faqToDelete });
          setFaqToDelete(null);
        }}
      />
    </div>
  );
}

// Top navigation for the admin panel
function AdminTopNav({
  currentPath,
  onNavigate,
}: {
  currentPath: string;
  onNavigate: (href: string) => boolean;
}) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const visibleItems = navItems.filter(
    (item) => !item.admin || user?.role === item.admin,
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[#d9e2ec] bg-white/95 shadow-sm backdrop-blur supports-[backdrop-filter]:backdrop-blur">
      <div className="mx-auto flex min-h-16 w-full max-w-[1600px] items-center gap-3 px-4 md:px-6">
        <a
          href="/admin"
          onClick={(event) => {
            event.preventDefault();
            onNavigate("/admin");
          }}
          className="flex shrink-0 items-center gap-2 rounded-xl px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246bce]"
          aria-label="Ir al dashboard de NewSwindon"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f3460] text-[#f6c85f] shadow-sm">
            <span className="text-lg font-black">N</span>
          </span>
          <span className="hidden min-[460px]:block">
            <span className="block text-sm font-extrabold tracking-tight text-[#102a5c]">
              NewSwindon
            </span>
            <span className="block text-[0.62rem] font-bold uppercase tracking-[0.16em] text-slate-500">
              Panel Admin
            </span>
          </span>
        </a>

        <nav
          aria-label="Navegación principal del panel"
          className="hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto xl:flex"
        >
          {visibleItems.map((item) => {
            const isActive = currentPath === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(item.href);
                }}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246bce]",
                  isActive
                    ? "border-[#246bce]/15 bg-[#246bce]/10 text-[#246bce]"
                    : "border-transparent text-slate-500 hover:border-[#d9e2ec] hover:bg-slate-50 hover:text-[#102a5c]",
                )}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/");
            }}
            className="hidden min-h-10 items-center rounded-xl px-3 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#102a5c] lg:inline-flex"
          >
            Volver al sitio
          </a>
          <div className="hidden items-center gap-2 rounded-xl px-2 py-1.5 sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#246bce]/20 bg-[#e7f0ff] text-sm font-bold text-[#246bce]">
              {user?.name?.charAt(0).toUpperCase() ||
                user?.email?.charAt(0).toUpperCase()}
            </span>
            <span className="hidden max-w-[150px] lg:block">
              <span className="block truncate text-sm font-bold leading-none text-[#102a5c]">
                {user?.name || user?.email}
              </span>
              <span className="mt-1 block truncate text-xs text-slate-500">
                {user?.email}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d9e2ec] bg-white text-[#0f3460] shadow-sm transition-colors hover:bg-[#f6c85f]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246bce] xl:hidden"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
            aria-controls="admin-top-navigation-mobile"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={logout}
            className="hidden h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246bce] sm:inline-flex"
            aria-label="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden lg:inline">Salir</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="admin-top-navigation-mobile"
          className="border-t border-[#d9e2ec] bg-[#f8fbff] px-4 py-3 shadow-lg xl:hidden"
        >
          <div className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-sm sm:hidden">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#102a5c]">
                {user?.name || user?.email}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-9 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Salir
            </button>
          </div>
          <nav
            aria-label="Navegación móvil del panel"
            className="grid gap-1 sm:grid-cols-2"
          >
            {visibleItems.map((item) => {
              const isActive = currentPath === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    if (onNavigate(item.href)) setMobileMenuOpen(false);
                  }}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246bce]",
                    isActive
                      ? "border-[#246bce]/15 bg-[#246bce]/10 text-[#246bce]"
                      : "border-transparent text-slate-600 hover:border-[#d9e2ec] hover:bg-white hover:text-[#102a5c]",
                  )}
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              if (onNavigate("/")) setMobileMenuOpen(false);
            }}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-white hover:text-[#102a5c]"
          >
            <span aria-hidden="true">↩</span> Volver al sitio
          </a>
        </div>
      )}
    </header>
  );
}

// Gallery Management
function GalleryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingImage, setEditingImage] = useState<any>(null);
  const [formData, setFormData] = useState({
    url: "",
    caption: "",
    displayOrder: 0,
    isActive: true,
  });
  const [imageToDelete, setImageToDelete] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: images, isLoading } = trpc.gallery.listAll.useQuery(undefined, {
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
  const createMutation = trpc.gallery.create.useMutation({
    onSuccess: () => {
      toast.success("Imagen añadida");
      setIsDialogOpen(false);
      resetForm();
      utils.gallery.listAll.invalidate();
    },
    onError: (err) => {
      toast.error(err.message || "Error al añadir la imagen");
    },
  });
  const updateMutation = trpc.gallery.update.useMutation({
    onSuccess: () => {
      toast.success("Imagen actualizada");
      setIsDialogOpen(false);
      resetForm();
      utils.gallery.listAll.invalidate();
    },
    onError: (err) => {
      toast.error(err.message || "Error al actualizar la imagen");
    },
  });
  const deleteMutation = trpc.gallery.delete.useMutation({
    onSuccess: () => {
      toast.success("Imagen eliminada");
      utils.gallery.listAll.invalidate();
    },
    onError: (err) => {
      toast.error(err.message || "Error al eliminar la imagen");
    },
  });

  const resetForm = () => {
    setFormData({ url: "", caption: "", displayOrder: 0, isActive: true });
    setEditingImage(null);
  };

  const handleEdit = (image: any) => {
    setEditingImage(image);
    setFormData({
      url: image.url,
      caption: image.caption || "",
      displayOrder: image.displayOrder,
      isActive: image.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.url) {
      toast.error("La URL de la imagen es obligatoria");
      return;
    }
    if (editingImage) {
      updateMutation.mutate({ id: editingImage.id, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Galería</h1>
          <p className="text-muted-foreground">
            Gestiona las fotos de las instalaciones y eventos de la academia.
          </p>
        </div>
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-sm">
              <Plus className="mr-2 h-4 w-4" />
              Añadir Imagen
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[450px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">
                {editingImage ? "Editar" : "Nueva"} Imagen
              </DialogTitle>
              <DialogDescription>
                Sube una imagen mediante URL para mostrarla en la web.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-5 py-4">
              <div className="grid gap-2">
                <Label className="text-sm font-semibold">Imagen</Label>
                <ImageUpload
                  currentUrl={formData.url}
                  onUploadSuccess={(url) => setFormData({ ...formData, url })}
                />
                <div className="mt-2">
                  <Label
                    htmlFor="url"
                    className="text-xs text-muted-foreground"
                  >
                    O ingresa una URL manual
                  </Label>
                  <Input
                    id="url"
                    value={formData.url}
                    onChange={(e) =>
                      setFormData({ ...formData, url: e.target.value })
                    }
                    placeholder="https://ejemplo.com/foto.jpg"
                    className="rounded-lg mt-1 h-8 text-xs"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="caption" className="text-sm font-semibold">
                  Pie de foto (opcional)
                </Label>
                <Input
                  id="caption"
                  value={formData.caption}
                  onChange={(e) =>
                    setFormData({ ...formData, caption: e.target.value })
                  }
                  placeholder="Ej: Entrega de certificados 2023"
                  className="rounded-lg"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="order" className="text-sm font-semibold">
                    Orden
                  </Label>
                  <Input
                    id="order"
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        displayOrder: parseInt(e.target.value),
                      })
                    }
                    className="rounded-lg"
                  />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <Switch
                    id="img-active"
                    checked={formData.isActive}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, isActive: checked })
                    }
                  />
                  <Label
                    htmlFor="img-active"
                    className="text-sm font-semibold cursor-pointer"
                  >
                    Activa
                  </Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => setIsDialogOpen(false)}
                className="rounded-lg"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="rounded-lg px-8"
              >
                {editingImage ? "Guardar cambios" : "Añadir a la galería"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {images?.length === 0 ? (
          <Card className="col-span-full border-dashed bg-muted/20 py-20">
            <CardContent className="flex flex-col items-center gap-3">
              <ImageIcon className="h-12 w-12 text-muted-foreground/20" />
              <p className="text-lg font-medium text-muted-foreground">
                No hay imágenes en la galería
              </p>
            </CardContent>
          </Card>
        ) : (
          images?.map((image) => (
            <Card
              key={image.id}
              className={cn(
                "group border-none shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden",
                !image.isActive && "opacity-60 grayscale-[0.5]",
              )}
            >
              <div className="aspect-video relative overflow-hidden">
                <img
                  src={image.url}
                  alt={image.caption || ""}
                  className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-9 w-9 rounded-full"
                    onClick={() => handleEdit(image)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-9 w-9 rounded-full"
                    onClick={() => setImageToDelete(image.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {!image.isActive && (
                  <div className="absolute top-2 right-2 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    Inactiva
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <p className="text-sm font-semibold truncate text-foreground">
                  {image.caption || (
                    <span className="text-muted-foreground/40 italic">
                      Sin pie de foto
                    </span>
                  )}
                </p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-muted px-2 py-0.5 rounded">
                    Posición: {image.displayOrder}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      <ConfirmActionDialog
        open={imageToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setImageToDelete(null);
        }}
        title="Eliminar imagen"
        description="La imagen se retirará de la galería pública y no podrá recuperarse desde este panel."
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (imageToDelete === null) return;
          deleteMutation.mutate({ id: imageToDelete });
          setImageToDelete(null);
        }}
      />
    </div>
  );
}

// Settings Management
function SettingsManagement({
  onDirtyChange,
}: {
  onDirtyChange: (dirty: boolean) => void;
}) {
  const { data: allSettings, refetch: refetchSettings } =
    trpc.settings.getAllAdmin.useQuery(undefined, {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
    });

  const adminEmail =
    allSettings?.admin_email || allSettings?.google_admin_email;
  const sitePhone = allSettings?.site_phone;
  const siteEmail = allSettings?.site_email;
  const siteAddress = allSettings?.site_address;
  const siteHours = allSettings?.site_hours;
  const siteLatitude = allSettings?.site_latitude;
  const siteLongitude = allSettings?.site_longitude;
  const featureChatbot = allSettings?.feature_chatbot;
  const featureInscriptions = allSettings?.feature_inscriptions;

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [savedSiteInfo, setSavedSiteInfo] = useState({
    phone: "",
    email: "",
    address: "",
    hours: "",
    latitude: "",
    longitude: "",
  });
  const {
    data: operationalStatus,
    isLoading: isLoadingOperationalStatus,
    refetch: refetchOperationalStatus,
  } = trpc.system.status.useQuery(undefined, {
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
  const resendReady =
    operationalStatus?.integrations?.resend.configured ?? false;

  useEffect(() => {
    const nextEmail = adminEmail ?? "";
    const nextSiteInfo = {
      phone: sitePhone ?? "",
      email: siteEmail ?? "",
      address: siteAddress ?? "",
      hours: siteHours ?? "",
      latitude: siteLatitude ?? "",
      longitude: siteLongitude ?? "",
    };

    setEmail(nextEmail);
    setSavedEmail(nextEmail);
    setPhone(nextSiteInfo.phone);
    setSEmail(nextSiteInfo.email);
    setAddress(nextSiteInfo.address);
    setHours(nextSiteInfo.hours);
    setLatitude(nextSiteInfo.latitude);
    setLongitude(nextSiteInfo.longitude);
    setSavedSiteInfo(nextSiteInfo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allSettings]);

  const isSiteInfoDirty =
    JSON.stringify({
      phone,
      email: sEmail,
      address,
      hours,
      latitude,
      longitude,
    }) !== JSON.stringify(savedSiteInfo);
  const isNotificationEmailDirty = email !== savedEmail;
  const hasUnsavedChanges = isSiteInfoDirty || isNotificationEmailDirty;

  useEffect(() => {
    onDirtyChange(hasUnsavedChanges);
    return () => onDirtyChange(false);
  }, [hasUnsavedChanges, onDirtyChange]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const utils = trpc.useUtils();
  const setSettingBulkMutation = trpc.settings.setBulk.useMutation({
    onSuccess: () => {
      utils.settings.getAllAdmin.invalidate();
      toast.success("Configuración guardada correctamente");
    },
    onError: (err) => {
      toast.error(err.message || "Error al guardar la configuración");
    },
  });

  const setSettingMutation = trpc.settings.set.useMutation({
    onSuccess: () => {
      utils.settings.getAllAdmin.invalidate();
      toast.success("Configuración guardada correctamente");
    },
    onError: (err) => {
      toast.error(err.message || "Error al guardar la configuración");
    },
  });

  const sendTestEmailMutation = trpc.system.sendTestEmail.useMutation({
    onSuccess: () => {
      toast.success("Email de prueba enviado");
      void refetchOperationalStatus();
    },
    onError: (err) => {
      toast.error(err.message || "No se pudo enviar el email de prueba");
    },
  });

  const handleSendTestEmail = () => {
    if (!email || !email.includes("@")) {
      toast.error("Guardá un email de notificaciones válido antes de probar.");
      return;
    }
    sendTestEmailMutation.mutate();
  };

  const handleSaveCalendar = async () => {
    if (!email || !email.includes("@")) {
      toast.error("Por favor ingresa un correo válido");
      return;
    }
    try {
      await setSettingMutation.mutateAsync({
        key: "admin_email",
        value: email,
      });
      setSavedEmail(email);
      toast.success("Email de notificaciones guardado");
    } catch {
      toast.error("Error al guardar el email");
    }
  };

  const handleSaveSiteInfo = async () => {
    const latitudeValue = latitude.trim();
    const longitudeValue = longitude.trim();
    const hasLatitude = latitudeValue !== "";
    const hasLongitude = longitudeValue !== "";

    if (hasLatitude !== hasLongitude) {
      toast.error(
        "Ingresá latitud y longitud juntas, o dejá ambas vacías para usar la dirección.",
      );
      return;
    }

    if (hasLatitude && hasLongitude) {
      const numericLatitude = Number(latitudeValue);
      const numericLongitude = Number(longitudeValue);
      if (
        !Number.isFinite(numericLatitude) ||
        numericLatitude < -90 ||
        numericLatitude > 90
      ) {
        toast.error("La latitud debe ser un número entre -90 y 90.");
        return;
      }
      if (
        !Number.isFinite(numericLongitude) ||
        numericLongitude < -180 ||
        numericLongitude > 180
      ) {
        toast.error("La longitud debe ser un número entre -180 y 180.");
        return;
      }
    }

    try {
      const updates = [
        { key: "site_phone", value: phone },
        { key: "site_email", value: sEmail },
        { key: "site_address", value: address },
        { key: "site_hours", value: hours },
        { key: "site_latitude", value: latitude },
        { key: "site_longitude", value: longitude },
      ];

      await setSettingBulkMutation.mutateAsync(updates);
      setSavedSiteInfo({
        phone,
        email: sEmail,
        address,
        hours,
        latitude,
        longitude,
      });
      toast.success("Información del sitio guardada correctamente");
    } catch {
      toast.error("Error al guardar la información del sitio");
    }
  };

  const toggleFeature = async (key: string, currentValue: string) => {
    const newValue = currentValue === "true" ? "false" : "true";
    try {
      await setSettingMutation.mutateAsync({ key, value: newValue });
      toast.success("Estado de funcionalidad actualizado");
      refetchSettings();
    } catch {
      toast.error("Error al actualizar funcionalidad");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Ajustes del Sistema</h1>
        <p className="text-muted-foreground">
          Configura las integraciones y parámetros globales
        </p>
      </div>

      <Card className="border-[#d9e2ec] bg-slate-50/70">
        <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Estado operativo</CardTitle>
            <CardDescription>
              Señales internas protegidas para detectar problemas antes de
              publicar cambios.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetchOperationalStatus()}
            disabled={isLoadingOperationalStatus}
            aria-busy={isLoadingOperationalStatus}
          >
            {isLoadingOperationalStatus && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Actualizar
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border bg-background p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Base de datos
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  operationalStatus?.database === "ok"
                    ? "bg-emerald-500"
                    : "bg-rose-500",
                )}
              />
              {isLoadingOperationalStatus
                ? "Comprobando…"
                : operationalStatus?.database === "ok"
                  ? "Operativa"
                  : "No disponible"}
            </p>
          </div>
          <div className="rounded-xl border bg-background p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Cache Redis/Valkey
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  operationalStatus?.cache.ready
                    ? "bg-emerald-500"
                    : "bg-slate-400",
                )}
              />
              {operationalStatus?.cache.ready
                ? "Conectada"
                : operationalStatus?.cache.configured
                  ? "Configurada, no conectada"
                  : "Opcional no configurada"}
            </p>
          </div>
          <div className="rounded-xl border bg-background p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Email
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  operationalStatus?.integrations?.resend.configured
                    ? "bg-emerald-500"
                    : "bg-amber-500",
                )}
              />
              {operationalStatus?.integrations?.resend.configured
                ? "Listo"
                : "Falta proveedor o remitente"}
            </p>
            <ul className="mt-2 space-y-1 text-xs leading-5 text-muted-foreground">
              <li>
                {operationalStatus?.integrations?.resend.hasGmailApi
                  ? "Gmail API cargada"
                  : operationalStatus?.integrations?.resend.hasSmtp
                    ? "SMTP/Gmail cargado"
                    : operationalStatus?.integrations?.resend.hasApiKey
                      ? "Resend cargado"
                      : "Falta Gmail API, SMTP o RESEND_API_KEY"}
              </li>
              <li>
                {operationalStatus?.integrations?.resend.hasFrom
                  ? "EMAIL_FROM cargado"
                  : "Falta EMAIL_FROM"}
              </li>
              <li>{email ? "Email destino cargado" : "Falta email destino"}</li>
            </ul>
          </div>
          <div className="rounded-xl border bg-background p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Uploads
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  operationalStatus?.integrations?.uploads.cloudinaryConfigured
                    ? "bg-emerald-500"
                    : "bg-slate-400",
                )}
              />
              {operationalStatus?.integrations?.uploads.cloudinaryConfigured
                ? "Cloudinary"
                : "Local"}
            </p>
          </div>
          <div className="rounded-xl border bg-background p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Última comprobación
            </p>
            <p className="mt-1 text-sm font-semibold">
              {operationalStatus?.checkedAt
                ? new Date(operationalStatus.checkedAt).toLocaleTimeString(
                    "es-AR",
                  )
                : "Pendiente"}
            </p>
          </div>
        </CardContent>
      </Card>

      {hasUnsavedChanges && (
        <div
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          role="status"
        >
          Tenés cambios sin guardar. Guardá cada sección antes de cerrar o
          cambiar de pantalla.
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-primary" />
            <CardTitle>Información del Sitio</CardTitle>
          </div>
          <CardDescription>
            Datos de contacto que se muestran en todo el sitio web.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="site-phone">Teléfono de Contacto</Label>
            <Input
              id="site-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="15 3070-7350"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="site-email">Email de Contacto</Label>
            <Input
              id="site-email"
              type="email"
              autoComplete="email"
              value={sEmail}
              onChange={(e) => setSEmail(e.target.value)}
              placeholder="swindoncollege2@gmail.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="site-address">
              Dirección para el sitio y el mapa
            </Label>
            <Input
              id="site-address"
              autoComplete="street-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ej: Av. Santa Fe 1234, CABA"
              aria-describedby="site-address-help"
            />
            <p id="site-address-help" className="text-xs text-muted-foreground">
              Se muestra en la landing de Empresas y se utiliza para ubicar el
              mapa público.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="site-hours">Horarios de Atención</Label>
            <Input
              id="site-hours"
              autoComplete="off"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="Ej: Lunes a Viernes 9:00 - 20:00"
            />
          </div>
          <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/20 p-4">
            <div>
              <p className="font-semibold text-foreground">
                Coordenadas del mapa
              </p>
              <p
                id="site-coordinates-help"
                className="mt-1 text-xs text-muted-foreground"
              >
                Se usan para ubicar el pin exacto en Home y Empresas. Podés
                copiarlas desde Google Maps: latitud entre -90 y 90, longitud
                entre -180 y 180.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="site-latitude">Latitud</Label>
                <Input
                  id="site-latitude"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="-90"
                  max="90"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="-34.5247"
                  aria-describedby="site-coordinates-help"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="site-longitude">Longitud</Label>
                <Input
                  id="site-longitude"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="-180"
                  max="180"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="-58.5256"
                  aria-describedby="site-coordinates-help"
                />
              </div>
            </div>
          </div>
          <Button
            onClick={handleSaveSiteInfo}
            disabled={setSettingBulkMutation.isPending || !isSiteInfoDirty}
            aria-busy={setSettingBulkMutation.isPending}
            className="w-full md:w-auto"
          >
            {setSettingBulkMutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Guardar Información del Sitio
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-primary" />
            <CardTitle>Control de Funciones (Feature Flags)</CardTitle>
          </div>
          <CardDescription>
            Activa o desactiva funcionalidades del sitio en tiempo real.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border">
            <div className="space-y-0.5">
              <Label className="text-base font-bold">
                Asistente Virtual (Chatbot)
              </Label>
              <p className="text-sm text-muted-foreground">
                Habilita el chatbot de consultas automáticas en la web.
              </p>
            </div>
            <Switch
              checked={featureChatbot === "true"}
              onCheckedChange={() =>
                toggleFeature("feature_chatbot", featureChatbot || "false")
              }
              disabled={setSettingMutation.isPending}
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border">
            <div className="space-y-0.5">
              <Label className="text-base font-bold">
                Inscripciones Abiertas
              </Label>
              <p className="text-sm text-muted-foreground">
                Muestra el formulario de contacto y las opciones de atención.
              </p>
            </div>
            <Switch
              checked={featureInscriptions === "true"}
              onCheckedChange={() =>
                toggleFeature(
                  "feature_inscriptions",
                  featureInscriptions || "false",
                )
              }
              disabled={setSettingMutation.isPending}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-primary" />
            <CardTitle>Email de Notificaciones</CardTitle>
          </div>
          <CardDescription>
            Configura qué email recibirá las notificaciones cuando alguien
            complete el formulario de contacto.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-notify-email">
              Email destino de notificaciones
            </Label>
            <Input
              id="admin-notify-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ejemplo@gmail.com"
            />
            <p className="text-xs text-muted-foreground">
              Este email recibirá una notificación profesional con todos los
              datos del contacto cada vez que alguien envíe el formulario.
            </p>
          </div>
          <Button
            onClick={handleSaveCalendar}
            disabled={setSettingMutation.isPending || !isNotificationEmailDirty}
          >
            {setSettingMutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Guardar Email de Notificaciones
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-muted/50 border-dashed">
        <CardHeader>
          <CardTitle className="text-sm">
            Estado del Servicio de Email
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 text-sm">
            <div
              className={cn(
                "mt-1.5 h-2 w-2 rounded-full",
                resendReady ? "bg-green-500" : "bg-amber-500",
              )}
            />
            <span>
              {resendReady
                ? "El servicio de email está configurado. Las notificaciones pueden enviarse automáticamente."
                : "El servicio de email todavía está incompleto. Para Gmail API revisá GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_USER y EMAIL_FROM en Render."}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            El sistema envía: (1) confirmación al usuario con plantilla
            profesional, (2) notificación al admin con todos los datos del
            contacto.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={handleSendTestEmail}
            disabled={
              !resendReady ||
              !email ||
              isNotificationEmailDirty ||
              sendTestEmailMutation.isPending
            }
            aria-busy={sendTestEmailMutation.isPending}
          >
            {sendTestEmailMutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Enviar email de prueba
          </Button>
          {isNotificationEmailDirty && (
            <p className="text-xs text-muted-foreground">
              Guardá el email de notificaciones antes de enviar una prueba.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Audit Logs Management
function AuditLogsManagement() {
  const { data: logs, isLoading } = trpc.metrics.getAuditLogs.useQuery({
    limit: 50,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const getActionColor = (action: string) => {
    const a = action.toLowerCase();
    if (a.includes("create") || a.includes("add"))
      return "bg-green-100 text-green-700 border-green-200";
    if (a.includes("update") || a.includes("edit"))
      return "bg-blue-100 text-blue-700 border-blue-200";
    if (a.includes("delete") || a.includes("remove"))
      return "bg-red-100 text-red-700 border-red-200";
    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">
          Auditoría de Seguridad
        </h1>
        <p className="text-muted-foreground">
          Registro detallado de acciones administrativas para máxima
          transparencia.
        </p>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b">
          <CardTitle className="text-lg">Historial de Actividad</CardTitle>
          <CardDescription>
            Se muestran los últimos 50 eventos registrados.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/10">
                <TableRow>
                  <TableHead className="w-[180px]">Fecha y Hora</TableHead>
                  <TableHead>Administrador</TableHead>
                  <TableHead>Acción</TableHead>
                  <TableHead>Módulo</TableHead>
                  <TableHead className="max-w-[300px]">
                    Detalles del Cambio
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs?.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-12 text-muted-foreground"
                    >
                      No hay registros de actividad todavía.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs?.map((log: any) => (
                    <TableRow
                      key={log.id}
                      className="hover:bg-muted/5 transition-colors"
                    >
                      <TableCell className="text-xs font-medium">
                        <div className="flex flex-col">
                          <span>
                            {new Date(log.createdAt).toLocaleDateString(
                              "es-AR",
                            )}
                          </span>
                          <span className="text-muted-foreground">
                            {new Date(log.createdAt).toLocaleTimeString(
                              "es-AR",
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                            AD
                          </div>
                          <span className="text-sm font-medium">
                            Admin (ID: {log.userId})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border tracking-wider",
                            getActionColor(log.action),
                          )}
                        >
                          {log.action.replace("_", " ")}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {log.entityType?.toUpperCase()}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-[300px]">
                        <p className="text-xs leading-relaxed text-muted-foreground italic">
                          {log.details || "Sin detalles adicionales"}
                        </p>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// AI Doctor Management
function AIDoctorManagement() {
  const [output, setOutput] = useState<string>("");
  const [isExecuting, setIsExecuting] = useState(false);

  const runMutation = trpc.settings.runMaintenance.useMutation({
    onSuccess: (data) => {
      setOutput(
        data.output + (data.errors ? "\n\nERRORES:\n" + data.errors : ""),
      );
      toast.success("Diagnóstico finalizado");
      setIsExecuting(false);
    },
    onError: (error) => {
      setOutput("Error fatal: " + error.message);
      toast.error("Error al ejecutar el mantenimiento");
      setIsExecuting(false);
    },
  });

  const handleRun = (mode: "rules" | "ai") => {
    setIsExecuting(true);
    setOutput(
      `Iniciando ${mode === "ai" ? "IA Doctor" : "Escaneo de Reglas"}...\nPor favor espera, esto puede tardar unos segundos...`,
    );
    runMutation.mutate({ mode });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">AI Doctor</h1>
        <p className="text-muted-foreground">
          Autodiagnóstico y reparación inteligente del sistema.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-none shadow-sm hover:shadow-md transition-all">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <CheckCircle className="w-5 h-5" />
              </div>
              <CardTitle>Mantenimiento Rápido</CardTitle>
            </div>
            <CardDescription>
              Escanea el código buscando errores de permisos y filtros
              conocidos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => handleRun("rules")}
              disabled={isExecuting}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {isExecuting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              Ejecutar Reglas de Negocio
            </Button>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm hover:shadow-md transition-all border-l-4 border-l-purple-500">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                <TrendingUp className="w-5 h-5" />
              </div>
              <CardTitle>IA Smart Fixer</CardTitle>
            </div>
            <CardDescription>
              Usa inteligencia artificial para analizar lógica compleja y
              proponer mejoras automáticas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => handleRun("ai")}
              disabled={isExecuting}
              variant="secondary"
              className="w-full border-purple-200 hover:bg-purple-50 text-purple-700"
            >
              {isExecuting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Star className="mr-2 h-4 w-4" />
              )}
              Lanzar IA Doctor
            </Button>
          </CardContent>
        </Card>
      </div>

      {output && (
        <Card className="bg-slate-900 text-slate-100 font-mono text-xs overflow-hidden border-none shadow-2xl">
          <CardHeader className="border-b border-slate-800 bg-slate-900/50 py-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Consola de Salida
              </CardTitle>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/20" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <pre className="whitespace-pre-wrap leading-relaxed">{output}</pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Main Admin Page
export default function Admin() {
  const {
    user,
    loading,
    error: authError,
    isAuthenticated,
    refresh,
  } = useAuth();
  const path =
    typeof window !== "undefined" ? window.location.pathname : "/admin";
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [editorDirty, setEditorDirty] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(
    null,
  );

  const requestNavigation = useCallback(
    (href: string) => {
      if (
        (path === "/admin/settings" && settingsDirty) ||
        (path === "/admin/editor" && editorDirty)
      ) {
        setPendingNavigation(href);
        return false;
      }
      window.location.assign(href);
      return true;
    },
    [path, settingsDirty, editorDirty],
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <div>
              <p className="font-semibold">Conectando con el panel...</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Si el servicio estaba inactivo en Render, puede tardar unos
                segundos en despertar.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (authError && !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>No pudimos cargar el acceso</CardTitle>
            <CardDescription>
              El servidor o la base tardaron demasiado en responder. Probá de
              nuevo en unos segundos.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button onClick={() => void refresh()}>Reintentar</Button>
            <Button asChild variant="outline">
              <a href="/admin/login">Volver al login</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = "/admin/login";
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user?.role !== "admin" && user?.role !== "super_admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Acceso Denegado</CardTitle>
            <CardDescription>
              No tenés permisos para acceder a esta sección
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <a href="/">Volver al inicio</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderContent = () => {
    if (path === "/admin/contacts") return <ContactsManagement />;
    if (path === "/admin/testimonials") return <TestimonialsManagement />;
    if (path === "/admin/chatbot") return <ChatbotManagement />;
    if (path === "/admin/audit") return <AuditLogsManagement />;
    if (path === "/admin/gallery") return <GalleryManagement />;
    if (path === "/admin/settings") {
      return <SettingsManagement onDirtyChange={setSettingsDirty} />;
    }
    if (path === "/admin/editor" && user?.role === "super_admin") {
      return <VisualPageEditor onDirtyChange={setEditorDirty} />;
    }
    if (path === "/admin/ai-doctor") return <AIDoctorManagement />;
    if (path === "/admin/content" && user?.role === "super_admin")
      return <ContentManagement />;
    if (path === "/admin/users" && user?.role === "super_admin")
      return <UserManagement />;
    return <DashboardOverview />;
  };

  return (
    <div className="min-h-screen min-w-0 bg-[#f4f7fb]">
      <AdminTopNav currentPath={path} onNavigate={requestNavigation} />
      <main className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-[1600px] min-w-0 overflow-x-hidden p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>
      <ConfirmActionDialog
        open={pendingNavigation !== null}
        onOpenChange={(open) => {
          if (!open) setPendingNavigation(null);
        }}
        title="Cambios sin guardar"
        description="Tenés cambios sin guardar en esta pantalla. Si salís ahora, se perderán."
        confirmLabel="Salir sin guardar"
        onConfirm={() => {
          const destination = pendingNavigation;
          setPendingNavigation(null);
          if (destination) window.location.assign(destination);
        }}
      />
    </div>
  );
}
