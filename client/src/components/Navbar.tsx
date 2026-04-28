import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  BookOpen,
  GraduationCap,
  Mail,
  Menu,
  Phone,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/#cursos", label: "Programas" },
  { href: "/#nosotros", label: "Metodo" },
  { href: "/empresas", label: "Empresas" },
  { href: "/#testimonios", label: "Testimonios" },
  { href: "/#contacto", label: "Contacto" },
];

export function Navbar() {
  const { data: phone } = trpc.settings.get.useQuery({ key: "site_phone" });
  const { data: email } = trpc.settings.get.useQuery({ key: "site_email" });
  const displayPhone = phone || "15 3070-7350";
  const displayEmail = email || "swindoncollege2@gmail.com";

  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setIsOpen(false);

    if (href.startsWith("/#")) {
      const elementId = href.substring(2);

      if (location === "/") {
        const element = document.getElementById(elementId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        window.setTimeout(() => {
          const element = document.getElementById(elementId);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }, 220);
      }

      return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isLinkActive = (href: string) => {
    if (href === "/") {
      return location === "/";
    }

    return href === location;
  };

  return (
    <>
      <div className="hidden border-b border-white/10 bg-[#102235] text-white md:block">
        <div className="container flex items-center justify-between gap-6 py-2 text-sm">
          <div className="flex items-center gap-6">
            <a
              href={`tel:${displayPhone.replace(/\s/g, "")}`}
              className="flex items-center gap-2 text-white/90 transition-opacity hover:opacity-80"
            >
              <Phone className="h-4 w-4 text-amber-300" />
              <span>{displayPhone}</span>
            </a>
            <a
              href={`mailto:${displayEmail}`}
              className="flex items-center gap-2 text-white/90 transition-opacity hover:opacity-80"
            >
              <Mail className="h-4 w-4 text-amber-300" />
              <span>{displayEmail}</span>
            </a>
          </div>
          <div className="flex items-center gap-2 text-white/90">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>Academia de ingles con foco academico, visual y humano</span>
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b transition-all duration-300",
          isScrolled
            ? "border-[rgba(23,50,77,0.08)] bg-[rgba(255,253,249,0.88)] shadow-sm backdrop-blur-xl"
            : "border-transparent bg-[rgba(255,253,249,0.72)] backdrop-blur-md"
        )}
      >
        <div className="container">
          <nav className="flex h-[4.5rem] items-center justify-between gap-4 md:h-20">
            <Link href="/" className="group flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-md shadow-slate-900/10 transition-transform group-hover:scale-[1.03]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-extrabold text-slate-900 md:text-xl">
                  NewSwindon
                </span>
                <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  English Academy
                </span>
              </div>
            </Link>

            <div className="hidden items-center gap-1 lg:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => handleNavClick(link.href)}
                  data-active={isLinkActive(link.href)}
                  className={cn(
                    "nav-link rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                    isLinkActive(link.href)
                      ? "bg-[rgba(23,50,77,0.06)] text-[var(--primary)]"
                      : "text-slate-600 hover:bg-[rgba(23,50,77,0.04)] hover:text-slate-900"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="hidden items-center gap-3 lg:flex">
              <div className="rounded-full border border-[rgba(23,50,77,0.08)] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                35 años de trayectoria
              </div>
              <Button
                asChild
                className="btn-shine rounded-xl bg-[var(--primary)] px-5 font-bold text-white hover:bg-[var(--primary-light)]"
              >
                <Link href="/#contacto" onClick={() => handleNavClick("/#contacto")}>
                  Inscribite ahora
                </Link>
              </Button>
            </div>

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" className="rounded-xl">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Abrir menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[320px] border-l-0 bg-[#fffdf9]">
                <div className="flex h-full flex-col">
                  <div className="flex items-center gap-3 pb-8">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-lg font-extrabold text-slate-900">NewSwindon</p>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                        English Academy
                      </p>
                    </div>
                  </div>

                  <nav className="flex flex-col gap-2">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => handleNavClick(link.href)}
                        className={cn(
                          "rounded-xl px-4 py-3 text-base font-semibold transition-colors",
                          isLinkActive(link.href)
                            ? "bg-[rgba(23,50,77,0.06)] text-[var(--primary)]"
                            : "text-slate-600 hover:bg-[rgba(23,50,77,0.04)] hover:text-slate-900"
                        )}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>

                  <div className="mt-auto rounded-[24px] border border-[rgba(23,50,77,0.08)] bg-[rgba(231,239,244,0.45)] p-5">
                    <div className="mb-4 space-y-3 text-sm">
                      <a
                        href={`tel:${displayPhone.replace(/\s/g, "")}`}
                        className="flex items-center gap-3 text-slate-700"
                      >
                        <Phone className="h-4 w-4 text-[var(--accent-dark)]" />
                        <span>{displayPhone}</span>
                      </a>
                      <a
                        href={`mailto:${displayEmail}`}
                        className="flex items-center gap-3 text-slate-700"
                      >
                        <Mail className="h-4 w-4 text-[var(--accent-dark)]" />
                        <span>{displayEmail}</span>
                      </a>
                    </div>
                    <Button
                      asChild
                      className="btn-shine w-full rounded-xl bg-[var(--primary)] font-bold text-white hover:bg-[var(--primary-light)]"
                    >
                      <Link href="/#contacto" onClick={() => handleNavClick("/#contacto")}>
                        Inscribite ahora
                      </Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </nav>
        </div>
      </header>
    </>
  );
}
