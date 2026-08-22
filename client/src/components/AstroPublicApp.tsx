import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ScrollToTop } from "@/components/ScrollToTop";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ContactForm } from "@/components/ContactForm";
import { GallerySection } from "@/components/GallerySection";
import { MapView } from "@/components/Map";
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { trpc } from "@/lib/trpc";
import Home from "@/pages/Home";
import Empresas from "@/pages/Empresas";
import { httpBatchLink } from "@trpc/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Router } from "wouter";
import superjson from "superjson";
import "@/index.css";
import { initBrowserObservability } from "@/observability";

const Chatbot = lazy(() =>
  import("@/components/Chatbot").then(({ Chatbot: Component }) => ({
    default: Component,
  }))
);

type PublicPage = "home" | "empresas";

type RuntimeProps = {
  initialPath: string;
  children: ReactNode;
  includeToaster?: boolean;
};

/**
 * Shared browser runtime for small public islands. Each island owns an isolated
 * query client so Astro can hydrate only the interactive part it renders.
 */
export function PublicRuntime({
  initialPath,
  children,
  includeToaster = false,
}: RuntimeProps) {
  const [queryClient] = useState(() => new QueryClient());
  useEffect(() => {
    initBrowserObservability();
  }, []);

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
    })
  );

  return (
    <ErrorBoundary>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider defaultTheme="light">
            <TooltipProvider>
              {includeToaster ? <Toaster /> : null}
              <AstroRouter initialPath={initialPath}>{children}</AstroRouter>
            </TooltipProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </trpc.Provider>
    </ErrorBoundary>
  );
}

export function PublicHeaderIsland({ initialPath }: { initialPath: string }) {
  return (
    <PublicRuntime initialPath={initialPath}>
      <ReadingProgress />
      <Navbar />
    </PublicRuntime>
  );
}

export function PublicFooterIsland({ initialPath }: { initialPath: string }) {
  return (
    <PublicRuntime initialPath={initialPath}>
      <Footer />
    </PublicRuntime>
  );
}

export function PublicFloatingIsland({
  initialPath,
  showChatbot = true,
}: {
  initialPath: string;
  showChatbot?: boolean;
}) {
  return (
    <PublicRuntime initialPath={initialPath}>
      <WhatsAppButton />
      {showChatbot ? <ChatbotBoundary enabled /> : null}
      <ScrollToTop />
    </PublicRuntime>
  );
}

export function PublicContactIsland({
  initialPath,
  contactType = "individual",
  address,
  latitude,
  longitude,
}: {
  initialPath: string;
  contactType?: "individual" | "empresa";
  address: string;
  latitude?: number;
  longitude?: number;
}) {
  return (
    <PublicRuntime initialPath={initialPath} includeToaster>
      <div className="grid gap-5">
        <MapView address={address} lat={latitude} lng={longitude} />
        <ContactForm
          contactType={contactType}
          showCompanyField={contactType === "empresa"}
        />
      </div>
    </PublicRuntime>
  );
}

export function PublicTestimonialsIsland({
  initialPath,
}: {
  initialPath: string;
}) {
  return (
    <PublicRuntime initialPath={initialPath}>
      <TestimonialsCarousel />
    </PublicRuntime>
  );
}

export function PublicGalleryIsland({ initialPath }: { initialPath: string }) {
  return (
    <PublicRuntime initialPath={initialPath}>
      <GallerySection />
    </PublicRuntime>
  );
}

/** Legacy fallback used only when the Astro server artifact is unavailable. */
export function AstroPublicApp({
  page,
  initialPath,
}: {
  page: PublicPage;
  initialPath: string;
}) {
  return (
    <PublicRuntime initialPath={initialPath}>
      <div className="flex min-h-screen flex-col">
        <a href="#main-content" className="skip-link">
          Saltar al contenido principal
        </a>
        <Navbar />
        <main id="main-content" className="flex-1">
          {page === "home" ? <Home /> : <Empresas />}
        </main>
        <Footer />
        <WhatsAppButton />
        <ChatbotBoundary enabled />
        <ScrollToTop />
      </div>
    </PublicRuntime>
  );
}

function AstroRouter({
  initialPath,
  children,
}: {
  initialPath: string;
  children: ReactNode;
}) {
  const locationHook = useAstroLocation(initialPath);
  return <Router hook={() => locationHook}>{children}</Router>;
}

function ChatbotBoundary({ enabled = true }: { enabled?: boolean }) {
  const { data: featureChatbot } = trpc.settings.get.useQuery(
    { key: "feature_chatbot" },
    { enabled }
  );

  if (!enabled || featureChatbot === "false") return null;

  return (
    <Suspense fallback={null}>
      <Chatbot />
    </Suspense>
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
    if (
      next.pathname !== window.location.pathname ||
      next.origin !== window.location.origin
    ) {
      window.location.assign(next.href);
      return;
    }

    window.history.pushState({}, "", next.href);
    setPath(`${next.pathname}${next.search}${next.hash}`);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPath(
        `${window.location.pathname}${window.location.search}${window.location.hash}`
      );
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return [path, navigate];
}
