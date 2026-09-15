import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Chrome, Loader2, Lock, Mail, GraduationCap } from "lucide-react";

const oauthMessages: Record<string, string> = {
  google_not_configured:
    "El acceso con Google todavía no está configurado en el servidor.",
  google_not_allowed: "Ese correo no está autorizado para acceder al panel.",
  google_cancelled: "Cancelaste el acceso con Google.",
  google_invalid_state: "La solicitud de acceso expiró. Volvé a intentarlo.",
  google_unavailable:
    "Google no pudo completar el acceso. Volvé a intentarlo en unos segundos.",
};

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const {
    data: googleEnabled,
    isLoading: isCheckingGoogleConfig,
    isError: googleConfigError,
    refetch: refetchGoogleConfig,
  } = trpc.auth.googleEnabled.useQuery(undefined, {
    retry: 1,
    retryDelay: 1_500,
    refetchOnWindowFocus: false,
  });

  const [oauthError] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("error") ?? "";
  });

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      window.location.assign("/admin");
    },
    onError: error => {
      const code = error.data?.code;
      const invalidCredentials =
        code === "UNAUTHORIZED" ||
        error.message.toLowerCase().includes("credenciales inválidas");

      if (invalidCredentials) {
        setError("Email o contraseña incorrectos.");
        return;
      }

      if (code === "TOO_MANY_REQUESTS") {
        setError(
          "Hubo demasiados intentos fallidos. Esperá unos minutos y volvé a intentar."
        );
        return;
      }

      setError(
        "No se pudo ingresar porque el servidor no completó la solicitud. Esperá unos segundos y volvé a intentar."
      );
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    loginMutation.mutate({ email, password });
  };

  const visibleError = error || oauthMessages[oauthError];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-5rem] top-1/4 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-[-5rem] h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <Card className="relative w-full max-w-md border-0 bg-card/95 shadow-2xl backdrop-blur">
        <CardHeader className="pb-2 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary shadow-lg">
            <GraduationCap className="h-10 w-10 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold">NewSwindon</CardTitle>
          <CardDescription className="text-base">
            Panel de Administración
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          {googleEnabled && !isCheckingGoogleConfig && (
            <>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full text-base font-semibold"
                onClick={() =>
                  window.location.assign("/api/oauth/google?returnTo=%2Fadmin")
                }
              >
                <Chrome className="mr-2 h-5 w-5" />
                Continuar con Google
              </Button>

              <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                <span>o acceso local</span>
                <span className="h-px flex-1 bg-border" />
              </div>
            </>
          )}

          {!googleEnabled && !isCheckingGoogleConfig && (
            <p className="mb-5 rounded-lg border border-muted bg-muted/40 px-4 py-3 text-center text-sm text-muted-foreground">
              El acceso con Google no está disponible en este momento. Ingresá
              con tu email y contraseña.
            </p>
          )}

          {googleConfigError && (
            <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <p className="font-medium">El servidor tardó en responder.</p>
              <p className="mt-1">
                En Render free puede pasar cuando la app se despierta. Podés
                ingresar con email o reintentar la conexión.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3 border-amber-300 bg-white"
                onClick={() => void refetchGoogleConfig()}
              >
                Reintentar conexión
              </Button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="flex items-center gap-2 font-semibold"
              >
                <Mail className="h-4 w-4" /> Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="h-11 text-base"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="flex items-center gap-2 font-semibold"
              >
                <Lock className="h-4 w-4" /> Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Tu contraseña"
                value={password}
                onChange={event => setPassword(event.target.value)}
                required
                autoComplete="current-password"
                className="h-11 text-base"
              />
            </div>

            {visibleError && (
              <div
                role="alert"
                aria-live="polite"
                className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
              >
                {visibleError}
              </div>
            )}

            <Button
              type="submit"
              className="h-11 w-full text-base font-semibold"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Ingresando...
                </>
              ) : (
                "Ingresar al Panel"
              )}
            </Button>
          </form>

          {googleEnabled && (
            <p className="mt-5 text-center text-xs text-muted-foreground">
              El acceso con Google está limitado a los correos autorizados por
              el administrador.
            </p>
          )}
          <div className="mt-4 text-center">
            <a
              href="/"
              className="text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              ← Volver al sitio
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
