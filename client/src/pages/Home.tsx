import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  HeartHandshake,
  MessageSquare,
  Phone,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCounterAnimation, useScrollAnimation } from "@/hooks/useScrollAnimation";
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel";
import { ContactForm } from "@/components/ContactForm";
import { GallerySection } from "@/components/GallerySection";
import { motion } from "framer-motion";
import { Helmet } from "@/components/Helmet";

const heroImage =
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80";

const bgImage1 =
  "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1400&q=80";

const bgImage2 =
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=80";

const learningJourney = [
  {
    icon: Users,
    stage: "Empezar temprano",
    title: "Ingles para ninos",
    audience: "Desde los 3 anos",
    description:
      "Clases ludicas y grupos reducidos para que el idioma se incorpore con naturalidad y confianza.",
    chips: ["Desde 3 anos", "Aprendizaje ludico", "Acompanamiento cercano"],
    accent: "from-sky-500 to-cyan-500",
    soft: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    icon: BookOpen,
    stage: "Construir una base solida",
    title: "Ingles general",
    audience: "Adolescentes y adultos",
    description:
      "Cursos por nivel con foco en speaking, listening, reading y writing para avanzar con ritmo sostenido.",
    chips: ["Todos los niveles", "Enfoque comunicativo", "Horarios flexibles"],
    accent: "from-[#1e3a5f] to-[#0f3460]",
    soft: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    icon: MessageSquare,
    stage: "Hablar con soltura",
    title: "Taller de conversacion",
    audience: "Practica real y grupos pequenos",
    description:
      "Encuentros para ganar fluidez, ampliar vocabulario y animarse a usar el idioma en situaciones cotidianas.",
    chips: ["Practica intensiva", "Grupos pequenos", "Temas actuales"],
    accent: "from-rose-500 to-orange-400",
    soft: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    icon: Award,
    stage: "Prepararte para rendir",
    title: "Examenes Cambridge",
    audience: "First Certificate y Proficiency",
    description:
      "Simulacros, devoluciones y estrategia docente para llegar bien preparado a instancias internacionales.",
    chips: ["FCE y CPE", "Practica guiada", "Feedback docente"],
    accent: "from-amber-500 to-orange-500",
    soft: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    icon: GraduationCap,
    stage: "Dar un paso academico",
    title: "Ingreso a profesorado",
    audience: "Profesorado y traductorado",
    description:
      "Preparacion para rendir ingresos con trabajo sobre comprension, produccion escrita y expresion oral.",
    chips: ["Profesorado", "Traductorado", "Preparacion integral"],
    accent: "from-violet-500 to-fuchsia-500",
    soft: "bg-violet-50 text-violet-700 border-violet-200",
  },
  {
    icon: Building2,
    stage: "Aplicarlo en el trabajo",
    title: "Ingles corporativo",
    audience: "Equipos y profesionales",
    description:
      "Programas a medida para empresas con contenidos utiles para reuniones, presentaciones y trato con clientes.",
    chips: ["In-company", "A medida", "Experiencia sostenida"],
    accent: "from-emerald-500 to-teal-500",
    soft: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

const educationalBenefits = [
  {
    icon: CheckCircle2,
    title: "Sin matricula de ingreso",
    description: "Podes inscribirte y empezar sin sumar un costo extra al comienzo.",
  },
  {
    icon: Award,
    title: "Evaluaciones sin cargo",
    description: "La nivelacion y las instancias internas forman parte del acompanamiento.",
  },
  {
    icon: Users,
    title: "Grupos reducidos",
    description: "Cada clase deja espacio para participar, preguntar y recibir devolucion.",
  },
  {
    icon: CalendarDays,
    title: "Horarios que se adaptan",
    description: "Turnos manana, tarde y noche para sostener la cursada con tu rutina.",
  },
  {
    icon: GraduationCap,
    title: "Docentes especializados",
    description: "Profesores con formacion didactica y foco en comunicacion real.",
  },
  {
    icon: HeartHandshake,
    title: "Seguimiento cercano",
    description: "Tu progreso se acompana durante todo el trayecto, no solo al inicio.",
  },
];

const heroHighlights = [
  "Grupos reducidos y acompanamiento real",
  "Programas para familias, estudiantes y profesionales",
  "Clases con objetivos claros desde el primer dia",
];

const teachingPillars = [
  {
    title: "Seguimiento que ordena el avance",
    description: "Cada etapa se cursa con objetivos visibles, practica sostenida y devoluciones utiles.",
  },
  {
    title: "Metodologia comunicativa",
    description: "El idioma se trabaja para usarlo, no para repetir estructuras sin contexto.",
  },
  {
    title: "Trayectos para distintas edades",
    description: "La experiencia cambia segun la etapa, pero el criterio academico se mantiene.",
  },
  {
    title: "Preparacion para metas concretas",
    description: "Examenes, ingreso a carreras o ingles laboral con el mismo cuidado docente.",
  },
];

const heroAudienceCards: Array<{
  icon: typeof Users;
  title: string;
  text: string;
}> = [
  {
    icon: Users,
    title: "Infancias y preadolescentes",
    text: "Aprenden jugando y ganando confianza.",
  },
  {
    icon: BookOpen,
    title: "Jovenes y adultos",
    text: "Trabajan por nivel con objetivos concretos.",
  },
  {
    icon: Award,
    title: "Examenes y proyectos",
    text: "Se preparan con practica y devolucion docente.",
  },
];

function HeroSection() {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden border-b border-white/10 bg-[#102235]"
    >
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Estudiantes en una clase colaborativa"
          className="h-full w-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
      </div>

      <div className="absolute left-1/2 top-16 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-300/10 blur-3xl" />

      <div className="container relative z-10 py-14 md:py-20 lg:py-24">
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.08fr)_400px]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="section-kicker border-white/20 bg-white/10 text-white backdrop-blur-sm">
              <BookOpen className="h-4 w-4 text-amber-300" />
              Instituto de ingles en Carapachay
            </span>

            <h1 className="mt-6 text-4xl font-bold text-white md:text-6xl">
              Ingles que acompana cada etapa de tu vida
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200 md:text-xl">
              Desde los primeros pasos hasta examenes internacionales o programas para
              empresas, organizamos el aprendizaje para que avanzar se sienta posible.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="btn-shine rounded-xl bg-[var(--accent)] px-7 text-base font-bold text-[var(--accent-foreground)] hover:bg-[var(--accent-light)]"
              >
                <a href="#contacto" className="cta-animate">
                  Quiero asesoramiento
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </a>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-xl border-white/20 bg-white/10 px-7 text-base font-semibold text-white backdrop-blur-sm hover:bg-white/15 hover:text-white"
              >
                <a href="#cursos">Ver recorridos</a>
              </Button>
            </div>

            <div className="mt-10 grid gap-3 text-sm text-white/90 sm:grid-cols-3">
              {heroHighlights.map((item) => (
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
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="section-shell relative hidden overflow-hidden border-white/15 bg-slate-950/25 p-6 text-white backdrop-blur-md lg:block"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-amber-300/10" />
            <div className="relative z-10">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
                Recorrido claro
              </p>
              <h2 className="mt-3 text-3xl text-white">Un solo lugar, varios puntos de partida</h2>

              <div className="mt-6 space-y-3">
                {heroAudienceCards.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/15 bg-white/10 px-4 py-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-white/15 text-amber-300">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-1 text-sm text-white/70">{item.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-3xl border border-white/15 bg-white/10 px-5 py-5">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/70">
                  Lo que suele destrabar la decision
                </p>
                <p className="mt-3 text-lg font-semibold text-white">
                  Sin matricula de ingreso, evaluacion de nivel y seguimiento cercano desde
                  la primera consulta.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function StatItem({
  icon: Icon,
  target,
  suffix,
  label,
}: {
  icon: typeof Users;
  target: number;
  suffix: string;
  label: string;
}) {
  const { count, ref } = useCounterAnimation(target, 2200);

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

function StatsBand() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="page-band bg-transparent py-10">
      <div className="container">
        <div
          ref={ref}
          className={cn(
            "section-shell grid gap-4 border-white/60 bg-white/80 p-5 md:grid-cols-3 md:p-6 fade-in-up",
            isVisible && "visible"
          )}
        >
          <StatItem icon={Clock3} target={35} suffix="+" label="anos acompanando trayectorias" />
          <StatItem icon={Users} target={1000} suffix="+" label="estudiantes formados" />
          <StatItem icon={Building2} target={50} suffix="+" label="empresas capacitadas" />
        </div>
      </div>
    </section>
  );
}

function LearningPathways() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.12 });

  return (
    <section id="cursos" className="page-band relative overflow-hidden py-20 md:py-24">
      <div className="deco-circle deco-circle-1" />
      <div className="deco-circle deco-circle-2" />
      <div className="deco-circle deco-circle-3" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[rgba(255,248,239,0.75)] to-transparent" />

      <div className="container relative z-10">
        <div
          ref={ref}
          className={cn("mx-auto mb-16 max-w-3xl text-center fade-in-up", isVisible && "visible")}
        >
          <span className="section-kicker">
            <BookOpen className="h-4 w-4" />
            Recorridos
          </span>
          <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
            Un recorrido distinto para cada objetivo
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            No todos llegan con la misma edad ni la misma meta. Por eso ordenamos los
            programas en una progresion clara para familias, estudiantes y profesionales.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <div className="section-shell overflow-hidden p-6 md:p-7">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                Como orientamos la cursada
              </p>
              <h3 className="mt-3 text-2xl text-slate-900">
                El mismo cuidado docente en todas las etapas
              </h3>
              <p className="mt-4 text-slate-600">
                Cambia el formato, la edad y el objetivo. Se mantiene el foco en
                participacion real, grupos cuidados y acompanamiento sostenido.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  "Orientacion inicial para ubicar nivel y necesidad.",
                  "Metodologia comunicativa con practica concreta.",
                  "Trayectos que pueden continuar hacia examenes o trabajo.",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-[var(--primary)]">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-medium text-slate-700">{point}</p>
                  </div>
                ))}
              </div>

              <Button
                asChild
                size="lg"
                className="btn-shine mt-8 w-full rounded-xl bg-[var(--primary)] font-bold text-white hover:bg-[var(--primary-dark)]"
              >
                <a href="#contacto" className="cta-animate">
                  Necesito orientacion
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </a>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute bottom-0 left-[19px] top-0 hidden w-px bg-gradient-to-b from-sky-200 via-slate-300 to-amber-200 md:block" />

            <div className="space-y-5">
              {learningJourney.map((track, index) => (
                <motion.article
                  key={track.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative pl-0 md:pl-14"
                >
                  <div className="absolute left-0 top-7 hidden md:flex">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white shadow-lg shadow-slate-900/10",
                        track.accent
                      )}
                    >
                      {index + 1}
                    </div>
                  </div>

                  <div className="course-card p-6 md:p-7">
                    <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                      <div className="max-w-2xl">
                        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                          {track.stage}
                        </p>
                        <h3 className="mt-2 text-2xl text-slate-900 md:text-[2rem]">
                          {track.title}
                        </h3>
                        <p className="mt-2 text-sm font-semibold text-[var(--primary)]">
                          {track.audience}
                        </p>
                        <p className="mt-4 text-slate-700">{track.description}</p>
                      </div>

                      <div
                        className={cn(
                          "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg shadow-slate-900/10",
                          track.accent
                        )}
                      >
                        <track.icon className="h-6 w-6" />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {track.chips.map((chip) => (
                        <span
                          key={chip}
                          className={cn("rounded-full border px-3 py-1 text-xs font-semibold", track.soft)}
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AcademicStorySection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.2 });

  return (
    <section id="nosotros" className="page-band relative overflow-hidden py-20 md:py-24">
      <div className="absolute right-0 top-10 h-64 w-64 rounded-full bg-sky-200/30 blur-3xl" />
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-stretch">
          <div className={cn("slide-in-left", isVisible && "visible")}>
            <div className="relative h-full min-h-[460px] overflow-hidden rounded-[32px] border border-white/20 shadow-xl shadow-slate-900/10">
              <img src={bgImage1} alt="Clase de ingles con trabajo en grupo" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102235]/90 via-[#102235]/40 to-[#102235]/10" />

              <div className="absolute left-5 top-5 rounded-2xl border border-white/15 bg-white/90 px-4 py-3 text-slate-900 shadow-lg shadow-slate-900/10 backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                  Trayectoria
                </p>
                <p className="mt-1 text-xl font-bold">35+ anos de experiencia academica</p>
              </div>

              <div className="absolute bottom-5 left-5 right-5 rounded-[28px] border border-white/15 bg-slate-950/50 p-6 text-white backdrop-blur-md">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/70">
                  Lo que se ve en clase
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    "Practica oral, escrita y auditiva en cada etapa.",
                    "Docentes que conocen el progreso de cada grupo.",
                    "Recursos digitales para continuar entre clases.",
                    "Preparacion enfocada en metas reales y no improvisadas.",
                  ].map((item) => (
                    <div key={item} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white/90">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            ref={ref}
            className={cn("section-shell overflow-hidden p-8 md:p-10 slide-in-right", isVisible && "visible")}
          >
            <span className="section-kicker">
              <GraduationCap className="h-4 w-4" />
              Nuestra propuesta
            </span>
            <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
              Aprender con continuidad cambia el resultado
            </h2>
            <p className="mt-5 text-lg text-slate-600">
              En NewSwindon el ingles se trabaja con criterio academico y cercania
              docente. La idea no es solo cursar, sino sostener un proceso que te lleve
              a usar el idioma con mas seguridad.
            </p>

            <div className="mt-8 grid gap-4">
              {teachingPillars.map((pillar) => (
                <div key={pillar.title} className="feature-tile flex items-start gap-4 bg-white/90">
                  <div className="mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{pillar.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{pillar.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                "Evaluacion inicial para ubicarte mejor desde el comienzo.",
                "Preparacion para Cambridge, carreras y contextos laborales.",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-[rgba(23,50,77,0.08)] bg-[rgba(255,255,255,0.8)] px-4 py-4 text-sm font-medium text-slate-700"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function BenefitsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="beneficios" className="page-band relative overflow-hidden py-20 md:py-24">
      <div className="absolute left-10 top-12 h-48 w-48 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="container">
        <div
          ref={ref}
          className={cn("mb-12 text-center fade-in-up", isVisible && "visible")}
        >
          <span className="section-kicker">
            <HeartHandshake className="h-4 w-4" />
            Elegir bien
          </span>
          <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
            Condiciones que ayudan a sostener la cursada
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            La experiencia no depende solo del programa. Tambien importa que inscribirte,
            organizar horarios y seguir el ritmo sea simple.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {educationalBenefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="feature-tile"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                <benefit.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-2xl text-slate-900">{benefit.title}</h3>
              <p className="mt-3 text-slate-700">{benefit.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EmpresasCTA() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="empresas" className="page-band relative py-20 md:py-24">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <img src={bgImage2} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="container relative z-10">
        <div
          ref={ref}
          className={cn(
            "overflow-hidden rounded-[32px] bg-[#102235]/95 backdrop-blur-sm fade-in-up",
            isVisible && "visible"
          )}
        >
          <div className="grid gap-8 px-6 py-8 md:px-10 md:py-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center">
            <div>
              <span className="section-kicker border-white/15 bg-white/10 text-white">
                <Building2 className="h-4 w-4 text-amber-300" />
                Empresas
              </span>
              <h2 className="mt-5 text-3xl text-white md:text-5xl">
                Capacitacion de ingles para equipos en movimiento
              </h2>
              <p className="mt-5 max-w-2xl text-lg text-slate-200">
                Diagnostico inicial, contenidos a medida y reportes claros para que RRHH
                pueda seguir el proceso sin sumar complejidad.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm text-white/80">
                {["Clases in-company o virtuales", "Contenidos por sector", "Seguimiento por objetivos"].map(
                  (item) => (
                    <span key={item} className="rounded-full border border-white/10 bg-white/10 px-3 py-2">
                      {item}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="section-shell border-white/10 bg-white/10 p-5 text-white">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["50+", "empresas"],
                  ["500+", "profesionales"],
                  ["30+", "anos"],
                  ["100%", "a medida"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-4 text-center"
                  >
                    <div className="text-2xl font-extrabold text-amber-300">{value}</div>
                    <div className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-white/70">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
              <Button
                asChild
                size="lg"
                className="btn-shine mt-5 w-full rounded-xl bg-[var(--accent)] font-bold text-[var(--accent-foreground)] hover:bg-[var(--accent-light)]"
              >
                <Link href="/empresas" className="cta-animate">
                  Ver programa corporativo
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="contacto" className="page-band py-20 md:py-24">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div
            ref={ref}
            className={cn("slide-in-left", isVisible && "visible")}
          >
            <div className="section-shell h-full p-8 md:p-10">
              <span className="section-kicker">
                <Phone className="h-4 w-4" />
                Empeza hoy
              </span>
              <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
                Contanos que necesitas y te orientamos
              </h2>
              <p className="mt-5 text-lg text-slate-600">
                Completando el formulario podemos sugerirte el programa mas adecuado segun
                edad, nivel actual y objetivo.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  ["Inscripcion guiada", "Te orientamos segun edad, nivel y objetivo."],
                  ["Respuesta clara", "Recibis una devolucion simple para saber como seguir."],
                  ["Proceso ordenado", "Consulta, orientacion y confirmacion sin vueltas innecesarias."],
                ].map(([title, text]) => (
                  <div key={title} className="feature-tile flex gap-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xl text-slate-900">{title}</h3>
                      <p className="mb-0 text-sm text-slate-600">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={cn("slide-in-right", isVisible && "visible")}>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Helmet
        title="Inicio"
        description="Instituto de ingles en Carapachay con recorridos claros, una propuesta academica visible y una experiencia de consulta simple."
      />
      <HeroSection />
      <StatsBand />
      <LearningPathways />
      <AcademicStorySection />
      <BenefitsSection />
      <GallerySection />
      <TestimonialsCarousel />
      <EmpresasCTA />
      <ContactSection />
    </>
  );
}
