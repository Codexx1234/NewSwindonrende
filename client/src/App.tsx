import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { lazy, Suspense, useEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { PageTransition } from "./components/PageTransition";
const Home = lazy(() => import("./pages/Home"));
const Empresas = lazy(() => import("./pages/Empresas"));
const Admin = lazy(() => import("./pages/Admin"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Navbar = lazy(() =>
  import("./components/Navbar").then(({ Navbar: Component }) => ({
    default: Component,
  }))
);
const Footer = lazy(() =>
  import("./components/Footer").then(({ Footer: Component }) => ({
    default: Component,
  }))
);
const WhatsAppButton = lazy(() =>
  import("./components/WhatsAppButton").then(
    ({ WhatsAppButton: Component }) => ({ default: Component })
  )
);
const ScrollToTop = lazy(() =>
  import("./components/ScrollToTop").then(({ ScrollToTop: Component }) => ({
    default: Component,
  }))
);
const ReadingProgress = lazy(() =>
  import("./components/ReadingProgress").then(
    ({ ReadingProgress: Component }) => ({ default: Component })
  )
);
import { trpc } from "./lib/trpc";
const Chatbot = lazy(() =>
  import("./components/Chatbot").then(({ Chatbot: Component }) => ({
    default: Component,
  }))
);

function PublicLayout({ children }: { children: React.ReactNode }) {
  const { data: featureChatbot } = trpc.settings.get.useQuery({
    key: "feature_chatbot",
  });
  const chatbotEnabled = featureChatbot !== "false";

  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-20" aria-hidden="true" />}>
        <ReadingProgress />
        <Navbar />
      </Suspense>
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          }
        >
          {children}
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
        <WhatsAppButton />
        {chatbotEnabled ? <Chatbot /> : null}
        <ScrollToTop />
      </Suspense>
    </div>
  );
}

function useScrollToTopOnRouteChange() {
  const [location] = useLocation();
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    if (!hasNavigatedRef.current) {
      hasNavigatedRef.current = true;
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location]);
}

function Router() {
  const [location] = useLocation();
  const trackPageView = trpc.metrics.trackPageView.useMutation();
  const lastTrackedLocationRef = useRef<string | null>(null);

  useScrollToTopOnRouteChange();

  useEffect(() => {
    // `useMutation()` returns a result object whose identity changes as the
    // mutation state changes. Depending on that object caused this effect to
    // fire again after every mutation, creating a request loop that hammered
    // daily_metrics and could starve normal database work such as admin login.
    // Track each route once instead.
    if (lastTrackedLocationRef.current === location) return;
    lastTrackedLocationRef.current = location;
    trackPageView.mutate();
    // Intentionally keyed only by route. The mutation instance itself must not
    // retrigger analytics when its pending/success state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return (
    <AnimatePresence mode="wait">
      <Switch>
        <Route path="/">
          <PageTransition key="home" skipInitialAnimation>
            <PublicLayout>
              <Home />
            </PublicLayout>
          </PageTransition>
        </Route>
        <Route path="/empresas">
          <PageTransition key="empresas">
            <PublicLayout>
              <Empresas />
            </PublicLayout>
          </PageTransition>
        </Route>
        <Route path="/admin/login">
          <PageTransition key="login">
            <LoginPage />
          </PageTransition>
        </Route>
        <Route path="/admin">
          <PageTransition key="admin">
            <Admin />
          </PageTransition>
        </Route>
        <Route path="/admin/:rest*">
          <PageTransition key="admin-rest">
            <Admin />
          </PageTransition>
        </Route>
        <Route path="/404">
          <PageTransition key="404">
            <PublicLayout>
              <NotFound />
            </PublicLayout>
          </PageTransition>
        </Route>
        <Route>
          <PageTransition key="not-found">
            <PublicLayout>
              <NotFound />
            </PublicLayout>
          </PageTransition>
        </Route>
      </Switch>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
