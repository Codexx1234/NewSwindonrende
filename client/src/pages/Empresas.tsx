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

const servicePrograms = [
  {
    icon: Briefcase,
    eyebrow: "Reuniones, mails y clientes",
    title: "Inglés para la comunicación del día a día",
    description:
      "Entrenamos a los equipos que necesitan hablar, escribir y responder con claridad en contextos laborales reales.",
    bullets: [
      "Business English para reuniones, presentaciones y seguimiento comercial",
      "Trabajo con vocabulario propio del sector y de cada área",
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
    title: "RRHH puede ver avances concretos",
    description:
      "Definimos un punto de partida, objetivos de trabajo y reportes simples para acompañar el proceso sin perder trazabilidad.",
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
      "No armamos cursos genéricos. Definimos para qué necesita inglés cada área antes de empezar.",
  },
  {
    title: "Cuida la experiencia de cursada",
    description:
      "Docentes, materiales y seguimiento sostienen continuidad, no solo asistencia.",
  },
  {
    title: "Le da visibilidad a RRHH",
    description:
      "El proceso incluye información útil para acompañar decisiones y mostrar progreso.",
  },
];

const logisticsHighlights = [
  "Modalidad in-company o en sede académica",
  "Evaluación de nivel inicial sin cargo",
  "Material didáctico incluido en el programa",
  "Más de 30 años de trabajo con empresas",
];

const process = [
  {
    step: "01",
    phase: "Entender",
    title: "Relevamos cómo usa inglés tu equipo",
    description:
      "Conversamos sobre nivel, funciones, momentos críticos y expectativas para que el programa parta de una necesidad real.",
    outcome: "Diagnóstico inicial y prioridades de trabajo",
    icon: Target,
  },
  {
    step: "02",
    phase: "Diseñar",
    title: "Armamos un plan claro y viable",
    description:
      "Definimos grupos, modalidad, frecuencia, objetivos y formato de seguimiento para que la implementación sea ordenada.",
    outcome: "Propuesta con cursada, enfoque y metas",
    icon: Briefcase,
  },
  {
    step: "03",
    phase: "Capacitar",
    title: "Damos clases alineadas al contexto",
    description:
      "El trabajo en aula se apoya en docentes, materiales y situaciones de uso que dialogan con la práctica cotidiana.",
    outcome: "Clases a medida con ritmo sostenido",
    icon: Users,
  },
  {
    step: "04",
    phase: "Medir",
    title: "Revisamos avances y próximos focos",
    description:
      "Observamos evolución, compartimos reportes y ajustamos el recorrido para sostener resultados en el tiempo.",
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
        <div ref={ref} className="text-3xl font-extrabold text-slate-800">
          {count}
          {suffix}
        </div>
        <p className="mb-0 text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function EmpresasHero() {
  return (
    <section className="relative overflow-hidden bg-[#102235]">
      <div className="absolute inset-0">
        <img
          src={companyHeroImage}
          alt="Equipo profesional en una reunión corporativa"
          className="h-full w-full object-cover"
        />
        <div className="hero-overlay absolute inset-0 bg-gradient-to-r from-[#102235]/95 via-[#102235]/80 to-[#102235]/60" />
      </div>

      <div className="container relative z-10 py-16 md:py-20 lg:py-24">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="section-kicker border-white/20 bg-white/15 text-white backdrop-blur-sm">
              <Building2 className="h-4 w-4 text-amber-300" />
              Formación para empresas
            </span>
            <h1 className="mt-6 text-4xl font-bold text-white md:text-6xl drop-shadow-lg">
              Inglés útil para equipos que se mueven
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100 md:text-xl">
              Diseñamos programas de inglés para reuniones, atención a clientes, liderazgo y áreas técnicas, con seguimiento claro para RRHH y coordinación.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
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

            <div className="mt-10 grid gap-3 text-sm text-white/90 sm:grid-cols-3">
              {[
                "Grupos por nivel, función o área",
                "Coaching para líderes y roles clave",
                "Reportes claros para RRHH y coordinación",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/15 bg-white/10 px-4 py-4 backdrop-blur-sm"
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
            className="section-shell hidden border-white/20 bg-white/15 p-6 backdrop-blur-md lg:block"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">
              Donde suele ayudar más
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              Un programa pensado para operar mejor
            </h2>
            <div className="mt-6 space-y-3">
              {[
                "Equipos que necesitan responder con más seguridad",
                "Líderes que presentan, coordinan o negocian",
                "Áreas técnicas que trabajan con vocabulario específico",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-300" />
                  <p className="text-sm text-white">{item}</p>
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
    <section className="page-band py-10">
      <div className="container">
        <div
          ref={ref}
          className={cn(
            "section-shell grid gap-6 p-6 md:p-7 lg:grid-cols-[280px_minmax(0,1fr)] fade-in-up",
            isVisible && "visible"
          )}
        >
          <div>
            <span className="section-kicker">
              <Award className="h-4 w-4" />
              Trayectoria
            </span>
            <h2 className="mt-4 text-3xl text-slate-900 md:text-4xl">
              Trayectoria que suma contexto y confianza
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Somos una academia con recorrido sostenido en formación corporativa, y eso se nota en la claridad con la que se implementa cada programa.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <StatCard icon={Award} target={30} suffix="+" label="años con empresas" />
            <StatCard icon={Building2} target={50} suffix="+" label="empresas acompañadas" />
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
    <section className="page-band py-20 md:py-24">
      <div className="container">
        <div
          ref={ref}
          className={cn("mb-12 max-w-3xl fade-in-up", isVisible && "visible")}
        >
          <span className="section-kicker">
            <Briefcase className="h-4 w-4" />
            Programas
          </span>
          <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
            Programas que acompañan el trabajo real
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            Organizamos la propuesta en bloques claros para que cada empresa identifique rápido qué formato necesita y cómo se sostiene en el tiempo.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-shell relative overflow-hidden border-slate-900/5 bg-gradient-to-br from-[#102235] via-[#17324d] to-[#224b72] p-8 text-white md:p-10"
          >
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-amber-300/15 blur-3xl" />
            <div className="absolute -bottom-10 left-[-20px] h-36 w-36 rounded-full bg-sky-300/10 blur-3xl" />

            <div className="relative z-10">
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

              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100">
                {featuredProgram.description}
              </p>

              <div className="mt-8 space-y-3">
                {featuredProgram.bullets.map((bullet) => (
                  <div
                    key={bullet}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-300" />
                    <p className="mb-0 text-sm text-white/90">{bullet}</p>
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
                  "section-shell overflow-hidden p-7 md:p-8",
                  index === 0 ? "bg-white/90" : "bg-[rgba(255,248,237,0.92)]"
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

                <p className="mt-5 text-slate-700">{program.description}</p>

                <div className="mt-6 space-y-3">
                  {program.bullets.map((bullet) => (
                    <div
                      key={bullet}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-3"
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
    <section className="page-band py-20 md:py-24">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div
            ref={ref}
            className={cn("section-shell p-8 md:p-10 slide-in-left", isVisible && "visible")}
          >
            <span className="section-kicker">
              <Handshake className="h-4 w-4" />
              Forma de trabajo
            </span>
            <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
              Una academia que entiende el ritmo empresarial
            </h2>
            <p className="mt-5 text-lg text-slate-600">
              Trabajamos con lógica académica y foco práctico: cuidar la calidad de cursada, pero también respetar tiempos, roles y necesidades concretas de cada organización.
            </p>

            <div className="mt-8 divide-y divide-slate-200/80 rounded-[28px] border border-slate-200/80 bg-white/70">
              {deliveryPrinciples.map((item, index) => (
                <div
                  key={item.title}
                  className="grid gap-3 px-5 py-5 sm:grid-cols-[44px_minmax(0,1fr)] sm:items-start"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--secondary)] text-sm font-extrabold text-[var(--primary)]">
                    0{index + 1}
                  </div>
                  <div>
                    <h3 className="text-xl text-slate-900">{item.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-5 py-4">
              <p className="mb-0 text-sm font-semibold text-amber-900">
                No vendemos horas de clase sueltas. Armamos procesos sostenibles para que aprender inglés tenga lugar dentro de la agenda real de trabajo.
              </p>
            </div>
          </div>

          <div className={cn("slide-in-right", isVisible && "visible")}>
            <div className="section-shell relative overflow-hidden p-0">
              <div className="relative min-h-[540px]">
                <img
                  src={companyWorkshopImage}
                  alt="Capacitación de equipos en un entorno profesional"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#102235]/92 via-[#102235]/55 to-[#102235]/20" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#102235]/20 via-transparent to-[#102235]/55" />

                <div className="relative z-10 flex h-full flex-col justify-between p-7 md:p-8">
                  <div className="max-w-sm rounded-[28px] border border-white/15 bg-white/12 p-5 text-white backdrop-blur-md">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-300">
                      Lo que suele valorar RRHH
                    </p>
                    <div className="mt-4 space-y-3">
                      {logisticsHighlights.map((item) => (
                        <div key={item} className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300" />
                          <p className="mb-0 text-sm text-slate-100">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      ["30+", "años de trabajo con empresas"],
                      ["50+", "organizaciones capacitadas"],
                      ["500+", "profesionales acompañados"],
                    ].map(([value, label]) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-white/15 bg-white/12 px-4 py-4 text-white backdrop-blur-md"
                      >
                        <div className="text-3xl font-extrabold text-amber-300">{value}</div>
                        <div className="mt-1 text-sm text-white/80">{label}</div>
                      </div>
                    ))}
                  </div>
                </div>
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
    <section className="page-band py-20 md:py-24">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div
            ref={ref}
            className={cn("fade-in-up", isVisible && "visible")}
          >
            <div className="section-shell p-8 md:p-9 lg:sticky lg:top-24">
              <span className="section-kicker">
                <TrendingUp className="h-4 w-4" />
                Implementación
              </span>
              <h2 className="mt-5 text-3xl text-slate-900 md:text-4xl">
                Cuatro pasos para ordenar la capacitación
              </h2>
              <p className="mt-5 text-base leading-7 text-slate-600">
                Mantenemos el proceso simple: entender, diseñar, capacitar y medir. Así cada parte sabe qué esperar y qué información va a recibir.
              </p>

              <div className="mt-8 space-y-3">
                {[
                  "Un interlocutor claro desde el inicio",
                  "Objetivos definidos antes de comenzar",
                  "Clases alineadas al contexto real",
                  "Reportes y ajustes durante el recorrido",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-3 text-sm font-semibold text-slate-700"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative pl-0 sm:pl-2">
            <div className="absolute bottom-6 left-5 top-6 hidden w-px bg-gradient-to-b from-slate-300 via-slate-200 to-transparent md:block" />

            <div className="space-y-5">
              {process.map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="relative md:pl-16"
                >
                  <div className="mb-3 flex items-center gap-3 md:absolute md:left-0 md:top-6 md:mb-0">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-lg shadow-slate-900/10">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500 md:hidden">
                      {item.step}
                    </span>
                  </div>

                  <div className="section-shell p-6 md:p-7">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500 md:inline-flex">
                        {item.step}
                      </span>
                      <span className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                        {item.phase}
                      </span>
                    </div>
                    <h3 className="mt-4 text-2xl text-slate-900">{item.title}</h3>
                    <p className="mt-3 text-slate-600">{item.description}</p>
                    <div className="mt-5 inline-flex rounded-full border border-amber-200/80 bg-amber-50/90 px-4 py-2 text-sm font-semibold text-amber-900">
                      {item.outcome}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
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
    <section id="contacto-empresas" className="page-band py-20 md:py-24">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div
            ref={ref}
            className={cn("slide-in-left", isVisible && "visible")}
          >
            <div className="section-shell h-full p-8 md:p-10">
              <span className="section-kicker">
                <Mail className="h-4 w-4" />
                Conversemos
              </span>
              <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
                Contanos qué necesita hoy tu equipo
              </h2>
              <p className="mt-5 text-lg text-slate-600">
                Completá el formulario y coordinamos una primera conversación para entender objetivos, modalidad y alcance del programa.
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
        description="Capacitación en inglés para empresas con una presentación más humana, académica y clara: programas agrupados, proceso visible y contacto simple."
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
