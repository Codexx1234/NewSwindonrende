import type { ElementType } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Handshake,
  Mail,
  Phone,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCounterAnimation, useScrollAnimation } from "@/hooks/useScrollAnimation";
import { ContactForm } from "@/components/ContactForm";
import { motion } from "framer-motion";
import { Helmet } from "@/components/Helmet";
import { trpc } from "@/lib/trpc";
import { WaveDivider } from "@/components/WaveDivider";

const companyHeroImage =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80";

const companyWorkshopImage =
  "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1400&q=80";

const companyPlanningImage =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80";

const servicePrograms = [
  {
    icon: Briefcase,
    eyebrow: "Reuniones, mails y clientes",
    title: "Inglés para la comunicación del día a día",
    description:
      "Entrenamos a los equipos que necesitan hablar, escribir y responder con claridad en contextos laborales reales.",
    bullets: [
      "Business English para reuniones, presentaciones y seguimiento comercial",
      "Vocabulario propio del sector, del área y del rol",
      "Práctica con situaciones que el equipo ya vive en su rutina",
    ],
  },
  {
    icon: Users,
    eyebrow: "Grupos y roles clave",
    title: "Formatos que se ajustan a cada equipo",
    description:
      "Armamos grupos por nivel o por función, y también recorridos individuales para líderes o puestos estratégicos.",
    bullets: [
      "Clases grupales con objetivos compartidos",
      "Coaching individual para referentes y mandos medios",
      "Horarios flexibles según operación y turnos",
    ],
  },
  {
    icon: TrendingUp,
    eyebrow: "Seguimiento visible",
    title: "Coordinación simple y avances claros",
    description:
      "Definimos un punto de partida, objetivos de trabajo y reportes breves para acompañar el proceso sin perder trazabilidad.",
    bullets: [
      "Evaluación inicial y metas por programa",
      "Reportes periódicos para coordinación interna",
      "Preparación certificada cuando el objetivo lo requiere",
    ],
  },
];

const deliveryPrinciples = [
  {
    title: "Se adapta al ritmo laboral",
    description:
      "La frecuencia, la modalidad y los horarios se ordenan según la dinámica real del equipo.",
  },
  {
    title: "Parte de objetivos concretos",
    description:
      "Definimos para qué necesita inglés cada área antes de empezar, sin cursos genéricos.",
  },
  {
    title: "Sostiene continuidad",
    description:
      "Docentes, materiales y seguimiento apuntan a que el programa avance, no solo a tomar asistencia.",
  },
  {
    title: "Hace visible el proceso",
    description:
      "La empresa recibe información útil para acompañar decisiones y mostrar progreso.",
  },
];

const hrHighlights = [
  "Diagnóstico inicial por nivel y objetivo",
  "Reportes breves para seguimiento interno",
  "Modalidad in-company, online o mixta",
  "Coordinación simple para altas, cambios y asistencia",
];

const process = [
  {
    step: "01",
    phase: "Entender",
    title: "Relevamos cómo usa inglés tu equipo",
    description:
      "Conversamos sobre nivel, funciones y momentos críticos para partir de una necesidad real.",
    outcome: "Diagnóstico inicial y prioridades",
    icon: Target,
  },
  {
    step: "02",
    phase: "Diseñar",
    title: "Armamos un plan claro y viable",
    description:
      "Definimos grupos, modalidad, frecuencia, objetivos y seguimiento con una implementación ordenada.",
    outcome: "Propuesta con formato y metas",
    icon: Briefcase,
  },
  {
    step: "03",
    phase: "Capacitar",
    title: "Damos clases alineadas al contexto",
    description:
      "Trabajamos con docentes, materiales y situaciones de uso conectadas con la práctica cotidiana.",
    outcome: "Clases a medida con foco real",
    icon: Users,
  },
  {
    step: "04",
    phase: "Medir",
    title: "Revisamos avances y próximos focos",
    description:
      "Observamos evolución, compartimos reportes y ajustamos el recorrido para sostener resultados.",
    outcome: "Seguimiento con ajustes y reportes",
    icon: TrendingUp,
  },
];

const stepStyles = [
  { bg: "#fffdf8", border: "rgba(15, 43, 70, 0.12)" },
  { bg: "#f4f8fb", border: "rgba(15, 43, 70, 0.12)" },
  { bg: "#fff8ef", border: "rgba(245, 158, 11, 0.2)" },
  { bg: "#f5f7fb", border: "rgba(15, 43, 70, 0.12)" },
];

function StatCard({
  icon: Icon,
  target,
  suffix,
  label,
}: {
  icon: ElementType;
  target: number;
  suffix: string;
  label: string;
}) {
  const { count, ref } = useCounterAnimation<HTMLDivElement>(target, 2100);

  return (
    <div className="stat-card flex items-center gap-4">
      <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-lg shadow-slate-900/10">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <div ref={ref} className="text-3xl font-extrabold text-slate-900">
          {count}
          {suffix}
        </div>
        <p className="mb-0 text-sm text-slate-600">{label}</p>
      </div>
    </div>
  );
}

function EmpresasHero() {
  return (
    <section className="relative overflow-hidden bg-[#0f2438]">
      <div className="absolute inset-0">
        <img
          src={companyHeroImage}
          alt="Equipo profesional en una reunión corporativa"
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-overlay absolute inset-0 bg-gradient-to-r from-[#07111b]/96 via-[#0d2234]/92 to-[#102235]/82" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.16),transparent_28%)]" />
      </div>

      <div className="container relative z-10 py-9 md:py-11 lg:py-12">
        <div className="grid items-end gap-5">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="section-kicker border-white/18 bg-slate-950/52 !text-white backdrop-blur-md font-handwriting text-lg px-4 py-2 rotate-[-2deg]">
              <Building2 className="h-4 w-4 text-[var(--secondary)]" />
              Formación para empresas
            </span>
            <h1 className="mt-5 max-w-2xl text-4xl font-bold font-serif text-white md:text-5xl lg:text-[3.35rem] lg:leading-[1.04] drop-shadow-md">
              Inglés útil para equipos que necesitan comunicarse mejor
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100 md:text-lg">
              Diseñamos programas para reuniones, atención a clientes, liderazgo y áreas
              técnicas, con seguimiento claro para RR. HH. y coordinación.
            </p>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="btn-shine rounded-xl bg-[var(--accent)] px-7 text-base font-bold text-[var(--accent-foreground)] shadow-lg hover:bg-[var(--accent-light)]"
              >
                <a href="#contacto-empresas" className="cta-animate">
                  Solicitar propuesta
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </a>
              </Button>
            </div>

            <div className="mt-6 grid gap-3 text-sm text-white/95 sm:grid-cols-3">
              {[
                "Grupos por nivel, función o área",
                "Coaching para líderes y roles clave",
                "Reportes claros para RR. HH. y coordinación",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/20 bg-slate-950/58 px-4 py-3 backdrop-blur-md"
                >
                  {item}
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="page-band py-8 md:py-12 bg-white relative">
      <div className="container">
        <div
          ref={ref}
          className={cn(
            "note-card bg-[var(--secondary)] text-[var(--secondary-foreground)] grid gap-8 p-6 md:p-8 lg:grid-cols-[300px_minmax(0,1fr)] fade-in-up shadow-xl rotate-[1deg]",
            isVisible && "visible"
          )}
        >
          <div>
            <span className="section-kicker font-handwriting text-lg rotate-[-2deg] inline-block mb-2 bg-[var(--accent)] text-white shadow-sm">
              <Award className="h-4 w-4 mr-2" />
              Trayectoria
            </span>
            <h2 className="mt-4 text-3xl font-serif font-bold text-[var(--foreground)] md:text-4xl">
              Experiencia que suma contexto y confianza
            </h2>
            <p className="mt-4 text-base leading-7 text-[var(--muted-foreground)]">
              Trayectoria concreta para equipos que necesitan avanzar con claridad.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard icon={Award} target={30} suffix="+" label="años con empresas" />
            <StatCard icon={Building2} target={50} suffix="+" label="organizaciones acompañadas" />
            <StatCard icon={Users} target={500} suffix="+" label="profesionales formados" />
            <StatCard icon={TrendingUp} target={100} suffix="%" label="programas a medida" />
          </div>
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  const featuredProgram = servicePrograms[0];
  const secondaryPrograms = servicePrograms.slice(1);

  return (
    <section className="page-band relative py-12 md:py-16">
      <WaveDivider position="top" color="#ffffff" />
      <div className="absolute right-0 top-1/4 h-80 w-80 organic-shape bg-[var(--accent-light)]/10 blur-3xl z-[-1]" />
      <div className="container mt-8">
        <div ref={ref} className={cn("mb-10 max-w-3xl fade-in-up", isVisible && "visible")}>
          <span className="section-kicker font-handwriting text-xl rotate-[-1deg] inline-block mb-2 bg-[var(--primary)] text-white shadow-md">
            <Briefcase className="h-4 w-4 mr-2" />
            Programas
          </span>
          <h2 className="mt-4 text-3xl font-serif font-bold text-[var(--foreground)] md:text-5xl">
            Formación en inglés pensada para necesidades reales de trabajo
          </h2>
          <p className="mt-4 text-base leading-7 text-[var(--muted-foreground)] md:text-lg">
            Cada programa parte del uso real del idioma dentro de la empresa y se adapta al
            sector, al rol y a los objetivos de cada equipo.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-shell relative overflow-hidden border-white/15 bg-[#0d2236] p-5 text-slate-50 shadow-2xl shadow-slate-950/15 md:p-6"
            style={{ background: "linear-gradient(160deg, #0d2236 0%, #163552 52%, #1f4f79 100%)" }}
          >
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-amber-300/15 blur-3xl" />
            <div className="absolute -bottom-10 left-[-20px] h-36 w-36 rounded-full bg-sky-300/10 blur-3xl" />

            <div className="relative z-10">
              <div className="mb-4 overflow-hidden rounded-[22px] border border-white/12">
                <img
                  src={companyPlanningImage}
                  alt="Equipo organizando un programa de capacitación"
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12 text-amber-300">
                  <featuredProgram.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-200">
                    {featuredProgram.eyebrow}
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-[#f8fbff] md:text-4xl">
                    {featuredProgram.title}
                  </h3>
                </div>
              </div>

              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100 md:text-lg">
                {featuredProgram.description}
              </p>

              <div className="mt-5 space-y-2.5">
                {featuredProgram.bullets.map((bullet) => (
                  <div
                    key={bullet}
                    className="flex items-start gap-3 rounded-2xl border border-white/20 bg-slate-950/55 px-4 py-2.5 text-slate-50 shadow-inner shadow-white/5 backdrop-blur-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-300" />
                    <p className="mb-0 text-sm text-white">{bullet}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.article>

          <div className="grid gap-4">
            {secondaryPrograms.map((program, index) => (
              <motion.article
                key={program.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className={cn(
                  "section-shell overflow-hidden p-5 md:p-6",
                  index === 0 ? "bg-white/95" : "bg-[rgba(253,248,240,0.96)]"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                    <program.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                      {program.eyebrow}
                    </p>
                    <h3 className="mt-2 text-2xl text-slate-900">{program.title}</h3>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-7 text-slate-700 md:text-base">
                  {program.description}
                </p>

                <div className="mt-4 space-y-2.5">
                  {program.bullets.map((bullet) => (
                    <div
                      key={bullet}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/92 px-4 py-2.5"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--primary)]" />
                      <p className="mb-0 text-sm text-slate-700">{bullet}</p>
                    </div>
                  ))}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function WhyChooseUs() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="page-band relative py-12 md:py-16">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div ref={ref} className={cn("slide-in-left relative", isVisible && "visible")}>
            <div className="absolute -left-10 -top-10 h-[250px] w-[250px] organic-shape bg-[var(--accent-light)]/20 blur-2xl z-[-1]" />
            <div className="p-4 md:p-5">
              <span className="section-kicker font-handwriting text-xl rotate-[-2deg] inline-block mb-2 bg-[var(--secondary)] text-[var(--secondary-foreground)] shadow-sm">
                <Handshake className="h-4 w-4 mr-2" />
                Forma de trabajo
              </span>
              <h2 className="mt-3 text-3xl font-serif font-bold text-[var(--foreground)] md:text-4xl">
                Una academia que entiende el ritmo empresarial
              </h2>
              <p className="mt-4 text-base leading-7 text-[var(--muted-foreground)] md:text-lg">
                Cuidamos la calidad de cursada sin perder de vista tiempos, roles y
                necesidades concretas de cada organización.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {deliveryPrinciples.map((item, index) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-sm hover:shadow-md transition-shadow hover:border-[var(--accent)]"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--secondary)] font-handwriting text-2xl font-bold text-[var(--primary)] mb-4 rotate-[5deg]">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold font-serif text-[var(--foreground)]">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-amber-200/85 bg-amber-50/92 px-4 py-3">
                <p className="mb-0 text-sm font-semibold text-amber-900">
                  No vendemos horas sueltas. Armamos procesos sostenibles para que aprender
                  inglés tenga lugar dentro de la agenda real de trabajo.
                </p>
              </div>
            </div>
          </div>

          <div className={cn("slide-in-right", isVisible && "visible")}>
            <div className="grid h-full gap-3.5">
              <div className="section-shell overflow-hidden p-0">
                <div className="relative min-h-[240px]">
                  <img
                    src={companyWorkshopImage}
                    alt="Capacitación de equipos en un entorno profesional"
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07111b]/96 via-[#102235]/78 to-[#102235]/34" />
                  <div className="relative z-10 flex h-full items-end p-5 md:p-6">
                    <div className="max-w-md rounded-[22px] border border-white/18 bg-slate-950/72 p-4 text-white shadow-xl shadow-slate-950/25 backdrop-blur-md">
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-300">
                        Coordinación simple
                      </p>
                      <p className="mt-2.5 text-sm leading-7 text-slate-50">
                        Centralizamos lo operativo para que la capacitación sea más fácil de
                        implementar, seguir y ajustar.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {hrHighlights.map((item) => (
                  <div
                    key={item}
                    className="feature-tile flex items-start gap-3 bg-white/96"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent-dark)]" />
                    <p className="mb-0 text-sm text-slate-700">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="page-band py-12 md:py-16 bg-[#faf8f5] relative">
      <WaveDivider position="top" color="#ffffff" />
      <div className="container mt-8">
        <div ref={ref} className={cn("mb-10 max-w-2xl fade-in-up", isVisible && "visible")}>
          <span className="section-kicker font-handwriting text-lg rotate-[-2deg] inline-block mb-2 shadow-sm bg-[var(--secondary)] text-[var(--secondary-foreground)]">
            <TrendingUp className="h-4 w-4 mr-2" />
            Implementación
          </span>
          <h2 className="mt-4 text-3xl font-serif font-bold text-[var(--foreground)] md:text-4xl">
            Proceso simple, resultados concretos
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {process.map((item, index) => (
            <motion.article
              key={item.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="group relative overflow-hidden border p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              style={{
                background: stepStyles[index].bg,
                borderColor: stepStyles[index].border,
                borderRadius: index % 2 === 0 ? "22px 20px 24px 18px" : "20px 22px 18px 24px",
              }}
            >
              <span className="absolute right-3 top-2 text-5xl font-extrabold text-slate-900/[0.035]">
                {item.step}
              </span>
              <div className="relative z-10 flex flex-col gap-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-md">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold leading-snug text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm font-semibold text-[var(--accent-dark)]">
                  {item.outcome}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  const { data: phone } = trpc.settings.get.useQuery({ key: "site_phone" });
  const { data: emailSetting } = trpc.settings.get.useQuery({ key: "site_email" });
  const { data: hours } = trpc.settings.get.useQuery({ key: "site_hours" });

  const displayPhone = phone || "15 3070-7350";
  const displayEmail = emailSetting || "swindoncollege2@gmail.com";
  const displayHours = hours || "Lunes a Viernes: 9:00 - 20:00";

  return (
    <section id="contacto-empresas" className="page-band relative py-12 md:py-16 overflow-hidden">
      <WaveDivider position="top" color="#ffffff" />
      <div className="absolute left-[-100px] top-[100px] w-[300px] h-[300px] organic-shape bg-[var(--secondary)]/30 blur-3xl z-[-1]" />
      <div className="container mt-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div ref={ref} className={cn("slide-in-left relative", isVisible && "visible")}>
            <div className="relative p-4 md:p-5">
              <span className="section-kicker font-handwriting text-xl rotate-[-2deg] inline-block mb-2 bg-[var(--accent)] text-white shadow-md">
                <Mail className="h-4 w-4 mr-2" />
                Conversemos
              </span>
              <h2 className="mt-3 text-3xl font-serif font-bold text-[var(--foreground)] md:text-5xl">
                Contanos qué necesita hoy tu equipo
              </h2>
              <p className="mt-4 text-base leading-7 text-[var(--muted-foreground)] md:text-lg">
                Completá el formulario y coordinamos una primera conversación para entender
                objetivos, modalidad y alcance del programa.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  {
                    href: `tel:${displayPhone.replace(/\s/g, "")}`,
                    icon: Phone,
                    label: "Teléfono directo",
                    value: displayPhone,
                  },
                  {
                    href: `mailto:${displayEmail}`,
                    icon: Mail,
                    label: "Email de contacto",
                    value: displayEmail,
                  },
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-[var(--border)] hover:border-[var(--accent)] transition-all group"
                  >
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-[var(--primary)] transition-transform group-hover:scale-110">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-handwriting font-bold uppercase tracking-wider text-[var(--accent-dark)]">
                        {item.label}
                      </p>
                      <p className="mt-1 text-[1rem] font-serif font-bold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">{item.value}</p>
                    </div>
                  </a>
                ))}

                <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-[var(--border)] group">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-[var(--primary)]">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-handwriting font-bold uppercase tracking-wider text-[var(--accent-dark)]">
                      Horario de atención
                    </p>
                    <p className="mt-1 text-[1rem] font-serif font-bold text-[var(--foreground)]">{displayHours}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={cn("slide-in-right relative", isVisible && "visible")}>
            <div className="absolute -right-10 -bottom-10 h-[200px] w-[200px] organic-shape bg-[var(--decorative-light)]/20 blur-2xl z-[-1]" />
            <div className="note-card bg-white p-6 md:p-8">
              <p className="font-handwriting text-center text-xl mb-4 text-[var(--primary)] rotate-[-1deg]">Asesoramiento corporativo</p>
              <ContactForm contactType="empresa" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Empresas() {
  return (
    <>
      <Helmet
        title="Inglés para Empresas"
        description="Capacitación en inglés para empresas: programas a medida, Business English, coaching para líderes y seguimiento para RR. HH. desde Carapachay."
      />
      <EmpresasHero />
      <StatsSection />
      <ServicesSection />
      <WhyChooseUs />
      <ProcessSection />
      <ContactSection />
    </>
  );
}
