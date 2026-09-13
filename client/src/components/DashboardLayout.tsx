import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getLoginUrl } from "@/const";
import {
  ChevronDown,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings as SettingsIcon,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";
import { Button } from "./ui/button";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
  { icon: MessageSquare, label: "Contactos", path: "/admin/contacts" },
  { icon: Star, label: "Testimonios", path: "/admin/testimonials" },
  { icon: HelpCircle, label: "Chatbot FAQs", path: "/admin/chatbot" },
  { icon: ImageIcon, label: "Galería", path: "/admin/gallery" },
  { icon: ShieldCheck, label: "Auditoría", path: "/admin/audit" },
  { icon: SettingsIcon, label: "Ajustes", path: "/admin/settings" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading, user, logout } = useAuth();

  if (loading) {
    return <DashboardLayoutSkeleton />;
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4">
        <div className="flex w-full max-w-md flex-col items-center gap-8 rounded-[28px] bg-[var(--card)] p-8 text-center shadow-xl">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg">
              <GraduationCap className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Iniciá sesión para continuar
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              El panel de administración requiere autenticación para proteger la
              información del sitio.
            </p>
          </div>
          <Button
            onClick={() => {
              window.location.href = getLoginUrl();
            }}
            size="lg"
            className="w-full shadow-lg transition-all hover:shadow-xl"
          >
            Iniciar sesión
          </Button>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayoutContent user={user} logout={logout}>
      {children}
    </DashboardLayoutContent>
  );
}

function DashboardLayoutContent({
  children,
  user,
  logout,
}: {
  children: React.ReactNode;
  user: NonNullable<ReturnType<typeof useAuth>["user"]>;
  logout: () => void;
}) {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const navigate = (path: string) => {
    setLocation(path);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="sticky top-0 z-50 border-b border-[var(--border)]/80 bg-[var(--background)]/95 shadow-sm backdrop-blur supports-[backdrop-filter]:backdrop-blur">
        <div className="mx-auto flex min-h-16 w-full max-w-[1600px] items-center gap-4 px-4 md:px-6">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="flex min-w-0 shrink-0 items-center gap-2 rounded-xl px-1 py-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            aria-label="Ir al dashboard de NewSwindon"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="hidden min-[460px]:block">
              <span className="block truncate text-sm font-extrabold tracking-tight text-[var(--foreground)]">
                NewSwindon
              </span>
              <span className="block text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
                Administración
              </span>
            </span>
          </button>

          <nav
            aria-label="Navegación principal del panel"
            className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex"
          >
            {menuItems.map(item => {
              const isActive = location === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${isActive ? "border-[var(--primary)]/15 bg-[var(--primary)]/10 text-[var(--primary)]" : "border-transparent text-[var(--muted-foreground)] hover:border-[var(--border)] hover:bg-[var(--card)] hover:text-[var(--foreground)]"}`}
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="group flex max-w-[220px] items-center gap-2 rounded-xl border border-transparent px-1.5 py-1.5 text-left transition-colors hover:border-[var(--border)] hover:bg-[var(--card)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  <Avatar className="h-9 w-9 border-2 border-[var(--primary)]/20 bg-white shadow-sm">
                    <AvatarFallback className="text-xs font-medium">
                      {user?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden min-w-0 md:block">
                    <span className="block truncate text-sm font-bold leading-none text-[var(--foreground)]">
                      {user?.name || "Administrador"}
                    </span>
                    <span className="mt-1 block truncate text-xs text-[var(--muted-foreground)]">
                      {user?.email || "-"}
                    </span>
                  </span>
                  <ChevronDown
                    className="hidden h-4 w-4 shrink-0 text-[var(--muted-foreground)] md:block"
                    aria-hidden="true"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-56 rounded-xl border-[var(--border)] bg-[var(--popover)] shadow-xl"
              >
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Cerrar sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(open => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--primary)] shadow-sm transition-colors hover:bg-[var(--accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] lg:hidden"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
              aria-controls="admin-mobile-navigation"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            id="admin-mobile-navigation"
            className="border-t border-[var(--border)] bg-[var(--card)] px-4 py-3 shadow-lg lg:hidden"
          >
            <p className="mb-2 px-2 text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
              Gestión del sitio
            </p>
            <nav
              aria-label="Navegación móvil del panel"
              className="grid gap-1 sm:grid-cols-2"
            >
              {menuItems.map(item => {
                const isActive = location === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => navigate(item.path)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-xl border px-3 text-left text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${isActive ? "border-[var(--primary)]/15 bg-[var(--primary)]/10 text-[var(--primary)]" : "border-transparent text-[var(--muted-foreground)] hover:border-[var(--border)] hover:bg-[var(--background)] hover:text-[var(--foreground)]"}`}
                  >
                    <item.icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-[1600px] bg-[var(--background)]/60 p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
