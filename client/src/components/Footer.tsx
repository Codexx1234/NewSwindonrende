import { Link } from "wouter";
import {
  BookMarked,
  Clock3,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { trpc } from "@/lib/trpc";

export function Footer() {
  const { data: phone } = trpc.settings.get.useQuery({ key: "site_phone" });
  const { data: email } = trpc.settings.get.useQuery({ key: "site_email" });
  const { data: address } = trpc.settings.get.useQuery({ key: "site_address" });
  const { data: hours } = trpc.settings.get.useQuery({ key: "site_hours" });

  const displayPhone = phone || "15 3070-7350";
  const displayEmail = email || "swindoncollege2@gmail.com";
  const displayAddress = address || "Carapachay, Buenos Aires, Argentina";
  const displayHours = hours || "Lunes a Viernes: 9:00 - 21:00";
  const currentYear = new Date().getFullYear();

  const handleNavClick = (href: string) => {
    if (!href.startsWith("/#")) return;

    const elementId = href.substring(2);
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      return;
    }

    window.setTimeout(() => {
      const delayedElement = document.getElementById(elementId);
      if (delayedElement) {
        delayedElement.scrollIntoView({ behavior: "smooth" });
      }
    }, 220);
  };

  return (
    <footer className="mt-10 overflow-hidden bg-[#102235] text-white">
      <div className="container py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.85fr_0.85fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-amber-300">
                <BookMarked className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-2xl text-white">NewSwindon</h3>
                <p className="text-xs uppercase tracking-[0.18em] text-white/55">
                  English Academy
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/70">
              Una identidad mas academica, mas clara y mejor ordenada para contar la misma propuesta educativa con mas presencia visual.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-900/80">
              <Sparkles className="h-4 w-4 text-amber-300" />
              35 años acompañando trayectorias
            </div>

            <div className="mt-6 flex gap-3">
              {[
                { href: "https://facebook.com/newswindon", icon: Facebook, label: "Facebook" },
                { href: "https://instagram.com/newswindon", icon: Instagram, label: "Instagram" },
                { href: "https://linkedin.com/company/newswindon", icon: Linkedin, label: "LinkedIn" },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/10 text-slate-900/80 transition-colors hover:bg-[var(--accent)] hover:text-white"
                >
                  <item.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-lg text-white">Navegacion</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              {[
                { href: "/", label: "Inicio" },
                { href: "/#cursos", label: "Programas" },
                { href: "/#nosotros", label: "Metodo" },
                { href: "/empresas", label: "Empresas" },
                { href: "/#contacto", label: "Contacto" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => handleNavClick(link.href)}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg text-white">Propuesta</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li>Ingles para ninos, jovenes y adultos</li>
              <li>Preparacion Cambridge</li>
              <li>Talleres de conversacion</li>
              <li>Ingreso a profesorados</li>
              <li>Capacitacion empresarial</li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg text-white">Contacto</h4>
            <ul className="mt-4 space-y-4 text-sm text-white/70">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300" />
                <a href={`tel:${displayPhone.replace(/\s/g, "")}`} className="hover:text-white">
                  {displayPhone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300" />
                <a href={`mailto:${displayEmail}`} className="hover:text-white">
                  {displayEmail}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300" />
                <span>{displayAddress}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock3 className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300" />
                <span>{displayHours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-5 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} NewSwindon. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <span>Sin matricula</span>
            <span>Sin derecho de examen</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
