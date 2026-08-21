import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ScrollToTop } from "@/components/ScrollToTop";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { trpc } from "@/lib/trpc";
import Empresas from "@/pages/Empresas";
import Home from "@/pages/Home";
import { httpBatchLink } from "@trpc/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Router } from "wouter";
import superjson from "superjson";
import "@/index.css";

const Chatbot = lazy(() =>
  import("@/components/Chatbot").then(({ Chatbot: Component }) => ({
    default: Component,
  })),
);

type PublicPage = "home" | "empresas";

export function AstroPublicApp({ page, initialPath }: { page: PublicPage; initialPath: string }) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: "/api/trpc",
          transformer: superjson,
          fetch(input, init) {
            return globalThis.fetch(input, {
              ...(init ?? {}),
              credentials: "include",
            });
          },
        }),
      ],
    }),
  );

  return (
    <ErrorBoundary>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider defaultTheme="light">
            <TooltipProvider>
              <Toaster />
              <Router hook={() => useAstroLocation(initialPath)}>
                <div className="min-h-screen flex flex-col">
                  <a href="#main-content" className="skip-link">Saltar al contenido principal</a>
                  <ReadingProgress />
                  <Navbar />
                  <main id="main-content" className="flex-1">
                    {page === "home" ? <Home /> : <Empresas />}
                  </main>
                  <Footer />
                  <WhatsAppButton />
                  <ChatbotBoundary />
                  <ScrollToTop />
                </div>
              </Router>
            </TooltipProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </trpc.Provider>
    </ErrorBoundary>
  );
}

function useAstroLocation(initialPath: string): [string, (to: string) => void] {
  const [path, setPath] = useState(() => {
    if (typeof window === "undefined") return initialPath;
    return `${window.location.pathname}${window.location.search}${window.location.hash}`;
  });

  const navigate = useCallback((to: string) => {
    if (typeof window === "undefined") return;

    const next = new URL(to, window.location.origin);
    if (next.pathname !== window.location.pathname || next.origin !== window.location.origin) {
      window.location.assign(next.href);
      return;
    }

    window.history.pushState({}, "", next.href);
    setPath(`${next.pathname}${next.search}${next.hash}`);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPath(`${window.location.pathname}${window.location.search}${window.location.hash}`);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return [path, navigate];
}

function ChatbotBoundary() {
  const { data: featureChatbot } = trpc.settings.get.useQuery({ key: "feature_chatbot" });

  if (featureChatbot === "false") return null;

  return (
    <Suspense fallback={null}>
      <Chatbot />
    </Suspense>
  );
}
