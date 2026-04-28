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

const companyHeroImage =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80";

const companyWorkshopImage =
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=80";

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
  const { count, ref } = useCounterAnimation(target, 2100);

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
        />
        <div className="hero-overlay absolute inset-0 bg-gradient-to-r from-[#081522]/95 via-[#0d2234]/90 to-[#102235]/75" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.16),transparent_28%)]" />
      </div>

      <div className="container relative z-10 py-10 md:py-12 lg:py-14">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_332px]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="section-kicker border-white/15 bg-slate-950/40 text-white backdrop-blur-md">
              <Building2 className="h-4 w-4 text-amber-300" />
              Formación para empresas
            </span>
            <h1 className="mt-5 max-w-2xl text-4xl font-bold text-white md:text-5xl lg:text-[3.35rem] lg:leading-[1.04]">
              Inglés útil para equipos que necesitan comunicarse mejor
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100 md:text-lg">
              Diseñamos programas para reuniones, atención a clientes, liderazgo y áreas
              técnicas, con seguimiento claro para RR. HH. y coordinación.
            </p>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row">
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

            <div className="mt-7 grid gap-3 text-sm text-white/90 sm:grid-cols-3">
              {[
                "Grupos por nivel, función o área",
                "Coaching para líderes y roles clave",
                "Reportes claros para RR. HH. y coordinación",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/15 bg-slate-950/40 px-4 py-3 backdrop-blur-md"
                >
                  {item}
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="section-shell hidden overflow-hidden border-white/15 bg-slate-950/60 p-0 text-white shadow-2xl shadow-slate-950/30 backdrop-blur-md lg:block"
          >
            <img
              src={companyPlanningImage}
              alt="Planificación de una capacitación corporativa"
              className="h-40 w-full object-cover"
            />
            <div className="p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">
                Dónde suele ayudar más
              </p>
              <h2 className="mt-3 text-2xl font-bold text-white">
                Un programa pensado para operar mejor
              </h2>
              <div className="mt-5 space-y-3">
                {[
                  "Equipos que necesitan responder con más seguridad",
                  "Líderes que presentan, coordinan o negocian",
                  "Áreas técnicas que trabajan con vocabulario específico",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.08] px-4 py-3"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-300" />
                    <p className="text-sm text-white">{item}</p>
                  </div>
                ))}
              </div>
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
    <section className="page-band py-6 md:py-8">
      <div className="container">
        <div
          ref={ref}
          className={cn(
            "section-shell grid gap-5 p-5 md:p-6 lg:grid-cols-[250px_minmax(0,1fr)] fade-in-up",
            isVisible && "visible"
          )}
        >
          <div>
            <span className="section-kicker">
              <Award className="h-4 w-4" />
              Trayectoria
            </span>
            <h2 className="mt-4 text-3xl text-slate-900 md:text-4xl">
              Experiencia que suma contexto y confianza
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-700 md:text-base">
              Reunimos la experiencia corporativa en un bloque visual único para que la
              propuesta se lea rápido y sin repeticiones.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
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
    <section className="page-band py-12 md:py-14">
      <div className="container">
        <div ref={ref} className={cn("mb-8 max-w-3xl fade-in-up", isVisible && "visible")}>
          <span className="section-kicker">
            <Briefcase className="h-4 w-4" />
            Programas
          </span>
          <h2 className="mt-4 text-3xl text-slate-900 md:text-5xl">
            Formación para empresas, más escaneable y más clara
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-700 md:text-lg">
            La propuesta se organiza en bloques concretos para que cada empresa identifique
            rápido qué necesita, qué incluye y cómo se sostiene.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-shell relative overflow-hidden border-slate-900/5 bg-gradient-to-br from-[#102235] via-[#17324d] to-[#224b72] p-6 text-white md:p-8"
          >
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-amber-300/15 blur-3xl" />
            <div className="absolute -bottom-10 left-[-20px] h-36 w-36 rounded-full bg-sky-300/10 blur-3xl" />

            <div className="relative z-10">
              <div className="mb-5 overflow-hidden rounded-[26px] border border-white/10">
                <img
                  src={companyPlanningImage}
                  alt="Equipo organizando un programa de capacitación"
                  className="h-44 w-full object-cover"
                />
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12 text-amber-300">
                  <featuredProgram.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-300">
                    {featuredProgram.eyebrow}
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-white md:text-4xl">
                    {featuredProgram.title}
                  </h3>
                </div>
              </div>

              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-100 md:text-lg">
                {featuredProgram.description}
              </p>

              <div className="mt-6 space-y-3">
                {featuredProgram.bullets.map((bullet) => (
                  <div
                    key={bullet}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-3 backdrop-blur-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-300" />
                    <p className="mb-0 text-sm text-white/92">{bullet}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.article>

          <div className="grid gap-5">
            {secondaryPrograms.map((program, index) => (
              <motion.article
                key={program.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className={cn(
                  "section-shell overflow-hidden p-6 md:p-7",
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

                <p className="mt-4 text-sm leading-7 text-slate-700 md:text-base">
                  {program.description}
                </p>

                <div className="mt-5 space-y-3">
                  {program.bullets.map((bullet) => (
                    <div
                      key={bullet}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3"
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
    <section className="page-band py-12 md:py-14">
      <div className="container">
        <div className="grid gap-6 lg:grid-cols-2">
          <div ref={ref} className={cn("slide-in-left", isVisible && "visible")}>
            <div className="section-shell h-full p-6 md:p-7">
              <span className="section-kicker">
                <Handshake className="h-4 w-4" />
                Forma de trabajo
              </span>
              <h2 className="mt-4 text-3xl text-slate-900 md:text-5xl">
                Una academia que entiende el ritmo empresarial
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-700 md:text-lg">
                Cuidamos la calidad de cursada sin perder de vista tiempos, roles y
                necesidades concretas de cada organización.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {deliveryPrinciples.map((item, index) => (
                  <div
                    key={item.title}
                    className="rounded-[24px] border border-slate-200/80 bg-white/80 px-5 py-5"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--secondary)] text-sm font-extrabold text-[var(--primary)]">
                      0{index + 1}
                    </div>
                    <div>
                      <h3 className="mt-4 text-xl text-slate-900">{item.title}</h3>
                      <p className="mt-2 text-sm leading-7 text-slate-700">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-5 py-4">
                <p className="mb-0 text-sm font-semibold text-amber-900">
                  No vendemos horas sueltas. Armamos procesos sostenibles para que aprender
                  inglés tenga lugar dentro de la agenda real de trabajo.
                </p>
              </div>
            </div>
          </div>

          <div className={cn("slide-in-right", isVisible && "visible")}>
            <div className="grid h-full gap-4">
              <div className="section-shell overflow-hidden p-0">
                <div className="relative min-h-[260px]">
                  <img
                    src={companyWorkshopImage}
                    alt="Capacitación de equipos en un entorno profesional"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081522]/95 via-[#102235]/72 to-[#102235]/28" />
                  <div className="relative z-10 flex h-full items-end p-6 md:p-7">
                    <div className="max-w-md rounded-[26px] border border-white/15 bg-slate-950/62 p-5 text-white shadow-xl shadow-slate-950/25 backdrop-blur-md">
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-300">
                        Coordinación simple
                      </p>
                      <p className="mt-3 text-sm leading-7 text-slate-100">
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
                    className="feature-tile flex items-start gap-3 bg-white/95"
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
    <section className="page-band py-12 md:py-14">
      <div className="container">
        <div ref={ref} className={cn("mb-8 max-w-3xl fade-in-up", isVisible && "visible")}>
          <span className="section-kicker">
            <TrendingUp className="h-4 w-4" />
            Implementación
          </span>
          <h2 className="mt-4 text-3xl text-slate-900 md:text-5xl">
            Un proceso corto, claro y fácil de seguir
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-700 md:text-lg">
            Reemplazamos la lógica de timeline por una grilla compacta de cuatro pasos para
            que el recorrido se lea rápido también en mobile.
          </p>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-4">
          {[
            "Un interlocutor claro desde el inicio",
            "Objetivos definidos antes de comenzar",
            "Clases alineadas al contexto real",
            "Reportes y ajustes durante el recorrido",
          ].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700"
            >
              {item}
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {process.map((item, index) => (
            <motion.article
              key={item.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="section-shell p-5 md:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-lg shadow-slate-900/10">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                  {item.step}
                </span>
              </div>

              <span className="mt-5 inline-flex text-sm font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                {item.phase}
              </span>
              <h3 className="mt-3 text-2xl text-slate-900">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-700">{item.description}</p>
              <div className="mt-5 rounded-2xl border border-amber-200/80 bg-amber-50/92 px-4 py-3 text-sm font-semibold text-amber-900">
                {item.outcome}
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
    <section id="contacto-empresas" className="page-band py-12 md:py-14">
      <div className="container">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div ref={ref} className={cn("slide-in-left", isVisible && "visible")}>
            <div className="section-shell h-full p-6 md:p-7">
              <span className="section-kicker">
                <Mail className="h-4 w-4" />
                Conversemos
              </span>
              <h2 className="mt-4 text-3xl text-slate-900 md:text-5xl">
                Contanos qué necesita hoy tu equipo
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-700 md:text-lg">
                Completá el formulario y coordinamos una primera conversación para entender
                objetivos, modalidad y alcance del programa.
              </p>

              <div className="mt-7 space-y-4">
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
                    className="feature-tile flex items-center gap-4"
                  >
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="mb-0 text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                        {item.label}
                      </p>
                      <p className="mb-0 text-base font-semibold text-slate-900">{item.value}</p>
                    </div>
                  </a>
                ))}

                <div className="feature-tile flex items-center gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="mb-0 text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                      Horario de atención
                    </p>
                    <p className="mb-0 text-base font-semibold text-slate-900">{displayHours}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={cn("slide-in-right", isVisible && "visible")}>
            <ContactForm contactType="empresa" />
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
        title="Empresas"
        description="Capacitación en inglés para empresas con una presentación más clara, más compacta y enfocada en objetivos concretos."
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
