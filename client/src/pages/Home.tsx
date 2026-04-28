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
  MonitorPlay,
  Phone,
  Plane,
  Sparkles,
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

const bgImage3 =
  "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1200&q=80";

const companyImage =
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80";

const courseColumns: Array<{
  title: string;
  eyebrow: string;
  image: string;
  imageAlt: string;
  accent: string;
  courses: Array<{
    name: string;
    description: string;
  }>;
}> = [
  {
    title: "Niños",
    eyebrow: "Desde los 3 años",
    image: bgImage1,
    imageAlt: "Niños participando en una actividad de aprendizaje",
    accent: "from-sky-500/20 via-cyan-400/10 to-transparent",
    courses: [
      {
        name: "Inglés para niños",
        description:
          "Clases lúdicas y grupos reducidos para incorporar el idioma con naturalidad, juego y confianza.",
      },
      {
        name: "Primeros pasos con acompañamiento cercano",
        description:
          "Un recorrido inicial pensado para sostener hábitos, comprensión y participación desde temprano.",
      },
    ],
  },
  {
    title: "Adolescentes",
    eyebrow: "Base, fluidez y exámenes",
    image: bgImage3,
    imageAlt: "Adolescentes en una clase con apoyo docente",
    accent: "from-[#21476d]/18 via-[#21476d]/8 to-transparent",
    courses: [
      {
        name: "Inglés general",
        description:
          "Cursos por nivel con foco en speaking, listening, reading y writing para avanzar con continuidad.",
      },
      {
        name: "Taller de conversación",
        description:
          "Encuentros para ganar fluidez, ampliar vocabulario y usar el idioma en contextos cotidianos.",
      },
      {
        name: "Exámenes Cambridge",
        description:
          "Simulacros, devoluciones y trabajo docente específico para llegar mejor preparado.",
      },
    ],
  },
  {
    title: "Adultos",
    eyebrow: "Objetivos concretos",
    image: bgImage2,
    imageAlt: "Adultos en una instancia de trabajo y conversación",
    accent: "from-amber-500/18 via-orange-400/10 to-transparent",
    courses: [
      {
        name: "Inglés general",
        description:
          "Cursos por nivel para sostener continuidad y usar el idioma con más seguridad.",
      },
      {
        name: "Ingreso a profesorado",
        description:
          "Preparación integral para profesorados y traductorados con trabajo académico específico.",
      },
      {
        name: "Inglés corporativo",
        description:
          "Programas a medida para reuniones, presentaciones, clientes y situaciones reales de trabajo.",
      },
    ],
  },
];

const educationalBenefits = [
  {
    icon: CheckCircle2,
    title: "Sin matrícula de ingreso",
    description: "Podés empezar sin sumar un costo extra al comienzo.",
  },
  {
    icon: Award,
    title: "Evaluación de nivel incluida",
    description: "La orientación inicial forma parte del acompañamiento.",
  },
  {
    icon: Users,
    title: "Grupos reducidos",
    description: "Cada clase deja espacio real para participar y preguntar.",
  },
  {
    icon: CalendarDays,
    title: "Horarios flexibles",
    description: "Opciones de mañana, tarde y noche para sostener la cursada.",
  },
  {
    icon: GraduationCap,
    title: "Docentes especializados",
    description: "Profesores con criterio didáctico y foco en comunicación real.",
  },
  {
    icon: HeartHandshake,
    title: "Devolución clara",
    description: "Sabés cómo venís y qué conviene reforzar en cada etapa.",
  },
];

const heroHighlights = [
  "Grupos reducidos y acompañamiento real",
  "Programas para cada etapa",
  "Objetivos claros desde el primer día",
];

const teachingPillars = [
  {
    title: "Seguimiento que ordena el avance",
    description: "Cada etapa tiene objetivos visibles, práctica sostenida y devoluciones útiles.",
  },
  {
    title: "Metodología comunicativa",
    description: "El idioma se trabaja para usarlo con contexto, no para repetir estructuras.",
  },
  {
    title: "Trayectos con metas concretas",
    description: "Exámenes, carreras o inglés laboral con el mismo criterio académico.",
  },
];

const heroAudienceCards: Array<{
  icon: typeof Users;
  title: string;
  text: string;
}> = [
  {
    icon: Users,
    title: "Niños y preadolescentes",
    text: "Aprenden jugando y ganando confianza.",
  },
  {
    icon: BookOpen,
    title: "Jóvenes y adultos",
    text: "Avanzan por nivel con objetivos concretos.",
  },
  {
    icon: Award,
    title: "Exámenes y proyectos",
    text: "Se preparan con práctica y devolución docente.",
  },
];

const whyChooseUsCards: Array<{
  icon: typeof Users;
  title: string;
  description: string;
  cardClass: string;
  iconClass: string;
  angle: string;
}> = [
  {
    icon: Plane,
    title: "Viajes de estudio",
    description: "Experiencias que conectan el idioma con situaciones reales y memorables.",
    cardClass: "bg-[#fff6ec] text-slate-900",
    iconClass: "bg-[#f6d9b8] text-[#8d4d23]",
    angle: "md:-rotate-[1.4deg]",
  },
  {
    icon: GraduationCap,
    title: "Aulas modernas",
    description: "Espacios preparados para trabajar con foco, ritmo y participación real.",
    cardClass: "bg-[#eef6fb] text-slate-900",
    iconClass: "bg-[#cfe4f2] text-[#184669]",
    angle: "md:rotate-[1.1deg]",
  },
  {
    icon: MonitorPlay,
    title: "Campus virtual",
    description: "Recursos digitales para seguir practicando entre clases sin perder continuidad.",
    cardClass: "bg-[#f5efe6] text-slate-900",
    iconClass: "bg-[#e6d3bb] text-[#684021]",
    angle: "md:-rotate-[0.9deg]",
  },
  {
    icon: CheckCircle2,
    title: "Seguimiento real",
    description: "Devoluciones claras para saber cómo avanzar y qué reforzar en cada etapa.",
    cardClass: "bg-[#edf8f2] text-slate-900",
    iconClass: "bg-[#cfead9] text-[#246247]",
    angle: "md:rotate-[1.6deg]",
  },
  {
    icon: Users,
    title: "Grupos reducidos",
    description: "Cada alumno tiene espacio para participar, consultar y sostener el proceso.",
    cardClass: "bg-[#f7f1fb] text-slate-900",
    iconClass: "bg-[#eadcf7] text-[#64458d]",
    angle: "md:-rotate-[1deg]",
  },
  {
    icon: Sparkles,
    title: "Enfoque comunicativo",
    description: "El idioma se trabaja para usarlo con soltura, contexto y objetivos concretos.",
    cardClass: "bg-[#fff9e8] text-slate-900",
    iconClass: "bg-[#f6ebad] text-[#7a6210]",
    angle: "md:rotate-[0.8deg]",
  },
];

function HeroSection() {
  return (
    <section id="inicio" className="relative overflow-hidden border-b border-white/10 bg-[#0f2438]">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Estudiantes en una clase colaborativa"
          className="h-full w-full object-cover object-center"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(7,19,31,0.96),rgba(7,19,31,0.82)_55%,rgba(7,19,31,0.88))]" />
      </div>

      <div className="container relative z-10 py-8 md:py-10 lg:py-12">
        <div className="grid items-end gap-5 lg:grid-cols-[minmax(0,1.06fr)_320px]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="section-kicker border-white/18 bg-slate-950/45 text-white shadow-lg shadow-slate-950/20 backdrop-blur-md">
              <BookOpen className="h-4 w-4 text-amber-300" />
              Instituto de inglés en Carapachay
            </span>

            <h1 className="mt-4 max-w-2xl text-4xl font-bold text-white md:text-5xl xl:text-[3.45rem] xl:leading-[1.02]">
              Inglés que acompaña cada etapa con una propuesta más clara
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-50 md:text-lg">
              Desde los primeros pasos hasta exámenes internacionales o programas para
              empresas, ordenamos el aprendizaje para que avanzar sea concreto y sostenible.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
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
                className="rounded-xl border-white/18 bg-slate-950/42 px-7 text-base font-semibold text-white backdrop-blur-md hover:bg-slate-950/50 hover:text-white"
              >
                <a href="#cursos">Ver programas</a>
              </Button>
            </div>

            <div className="mt-6 grid gap-3 text-sm text-white sm:grid-cols-3">
              {heroHighlights.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/12 bg-slate-950/40 px-4 py-3 backdrop-blur-md"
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
            className="section-shell relative hidden overflow-hidden border-white/12 bg-[rgba(11,27,44,0.88)] p-4 text-white shadow-2xl shadow-slate-950/25 backdrop-blur-md lg:block"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-amber-300/10" />
            <div className="relative z-10">
              <div className="overflow-hidden rounded-[20px] border border-white/10">
                <img
                  src={bgImage3}
                  alt="Clase de inglés con trabajo guiado"
                  className="h-36 w-full object-cover object-center"
                />
              </div>

              <p className="mt-4 text-sm font-semibold uppercase tracking-[0.18em] text-white/78">
                Cómo empezar
              </p>
              <h2 className="mt-2 text-2xl text-white">Elegí el formato según tu etapa y objetivo</h2>

              <div className="mt-4 space-y-3">
                {heroAudienceCards.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/12 bg-white/[0.12] px-4 py-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-white/[0.16] text-amber-300">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-1 text-sm text-white/92">{item.text}</p>
                      </div>
                    </div>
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
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-lg shadow-slate-900/10">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div ref={ref} className="text-3xl font-extrabold text-slate-900">
          {count}
          {suffix}
        </div>
        <p className="text-sm text-slate-600">{label}</p>
      </div>
    </div>
  );
}

function StatsBand() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="page-band bg-transparent py-5 md:py-6">
      <div className="container">
        <div
          ref={ref}
          className={cn(
            "section-shell grid gap-3 border-white/60 bg-white/[0.97] p-4 md:grid-cols-3 md:p-5 fade-in-up",
            isVisible && "visible"
          )}
        >
          <StatItem icon={Clock3} target={35} suffix="+" label="años acompañando trayectorias" />
          <StatItem icon={Users} target={1000} suffix="+" label="estudiantes formados" />
          <StatItem icon={Building2} target={50} suffix="+" label="organizaciones capacitadas" />
        </div>
      </div>
    </section>
  );
}

function LearningPathways() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.12 });

  return (
    <section id="cursos" className="page-band relative overflow-hidden py-10 md:py-12">
      <div className="deco-circle deco-circle-1" />
      <div className="deco-circle deco-circle-2" />
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[rgba(250,243,232,0.72)] to-transparent" />

      <div className="container relative z-10">
        <div ref={ref} className={cn("mx-auto max-w-3xl text-center fade-in-up", isVisible && "visible")}>
          <span className="section-kicker">
            <BookOpen className="h-4 w-4" />
            Programas
          </span>
          <h2 className="mt-4 text-3xl text-slate-900 md:text-4xl">
            Una oferta académica más clara y fácil de recorrer
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-700 md:text-lg">
            Ordenamos la propuesta en tres recorridos para que cada etapa se lea rápido, sin
            bloques redundantes ni scroll innecesario.
          </p>
        </div>

        <div className="mt-7 grid gap-4 xl:grid-cols-3">
          {courseColumns.map((column, index) => (
            <motion.article
              key={column.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: index * 0.06 }}
              className="course-group-card overflow-hidden"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={column.image}
                  alt={column.imageAlt}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  className={cn(
                    "absolute inset-0 bg-gradient-to-t from-[#081522]/90 via-[#081522]/38 to-transparent",
                    column.accent
                  )}
                />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/82">
                    {column.eyebrow}
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-white">{column.title}</h3>
                </div>
              </div>

              <div className="p-5 md:p-6">
                {column.courses.map((course, courseIndex) => (
                  <div
                    key={course.name}
                    className={cn(
                      "course-list-item",
                      courseIndex < column.courses.length - 1 && "border-b border-[rgba(15,43,70,0.10)]"
                    )}
                  >
                    <h4 className="text-lg font-semibold text-slate-900">{course.name}</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-700 md:text-[0.97rem]">
                      {course.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AcademicStorySection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.2 });

  return (
    <section id="nosotros" className="page-band relative overflow-hidden py-10 md:py-12">
      <div className="absolute right-0 top-10 h-64 w-64 rounded-full bg-sky-200/25 blur-3xl" />
      <div className="container">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:items-stretch">
          <div className={cn("slide-in-left", isVisible && "visible")}>
            <div className="relative h-full min-h-[360px] overflow-hidden rounded-[28px] border border-white/20 shadow-xl shadow-slate-900/10">
              <img
                src={bgImage1}
                alt="Clase de inglés con trabajo en grupo"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081421]/94 via-[#102235]/64 to-[#102235]/20" />

              <div className="absolute left-5 top-5 rounded-2xl border border-white/10 bg-[#fbf4e8] px-4 py-3 text-slate-900 shadow-lg shadow-slate-900/20">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                  Trayectoria
                </p>
                <p className="mt-1 text-xl font-bold">35+ años de experiencia académica</p>
              </div>

              <div className="absolute bottom-5 left-5 right-5 rounded-[24px] border border-white/10 bg-[rgba(11,27,44,0.9)] p-4 text-white backdrop-blur-md md:p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/80">
                  Lo que se ve en clase
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {[
                    "Práctica oral, escrita y auditiva en cada etapa.",
                    "Docentes que siguen el progreso de cada grupo.",
                    "Recursos digitales para continuar entre clases.",
                    "Metas reales y preparación sostenida.",
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-white/10 bg-white/[0.10] px-4 py-3 text-sm text-white"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            ref={ref}
            className={cn("section-shell overflow-hidden p-5 md:p-6 slide-in-right", isVisible && "visible")}
          >
            <span className="section-kicker">
              <GraduationCap className="h-4 w-4" />
              Nuestra propuesta
            </span>
            <h2 className="mt-4 text-3xl text-slate-900 md:text-4xl">
              Aprender con continuidad cambia el resultado
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-700 md:text-lg">
              En NewSwindon el inglés se trabaja con criterio académico y cercanía docente.
              El objetivo es sostener un proceso claro para usar el idioma con más seguridad.
            </p>

            <div className="mt-5 grid gap-3">
              {teachingPillars.map((pillar) => (
                <div key={pillar.title} className="feature-tile flex items-start gap-4 bg-white/95 p-4">
                  <div className="mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{pillar.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-700">{pillar.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                "Evaluación inicial para ubicarte mejor desde el comienzo.",
                "Preparación para Cambridge, carreras y contextos laborales.",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-[rgba(23,50,77,0.1)] bg-[rgba(255,255,255,0.92)] px-4 py-4 text-sm font-medium text-slate-700"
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
    <section id="beneficios" className="page-band relative overflow-hidden py-10 md:py-12">
      <div className="absolute left-10 top-12 h-48 w-48 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="container">
        <div ref={ref} className={cn("mb-7 text-center fade-in-up", isVisible && "visible")}>
          <span className="section-kicker">
            <HeartHandshake className="h-4 w-4" />
            Elegir bien
          </span>
          <h2 className="mt-4 text-3xl text-slate-900 md:text-4xl">
            Condiciones claras para sostener la cursada
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-700 md:text-lg">
            La experiencia mejora cuando inscribirte, organizar horarios y seguir el ritmo
            es simple desde el inicio.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {educationalBenefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="feature-tile p-4"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                <benefit.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl text-slate-900">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700 md:text-base">{benefit.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyChooseUsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.14 });

  return (
    <section className="page-band relative overflow-hidden py-10 md:py-12">
      <div className="container">
        <div ref={ref} className={cn("mb-7 max-w-3xl fade-in-up", isVisible && "visible")}>
          <span className="section-kicker">
            <Sparkles className="h-4 w-4" />
            ¿Por qué elegirnos?
          </span>
          <h2 className="mt-4 text-3xl text-slate-900 md:text-4xl">
            Una propuesta más viva, cercana y fácil de recordar
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-700 md:text-lg">
            Sumamos señales concretas de valor sin volver la página más larga ni más rígida.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {whyChooseUsCards.map((item, index) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className={cn("creative-note-card", item.cardClass, item.angle)}
            >
              <div
                className={cn(
                  "flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[18px]",
                  item.iconClass
                )}
              >
                <item.icon className="h-7 w-7" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-700 md:text-base">{item.description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function EmpresasCTA() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="empresas" className="page-band relative py-10 md:py-12">
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <img src={companyImage} alt="" className="h-full w-full object-cover object-center" />
      </div>
      <div className="container relative z-10">
        <div
          ref={ref}
          className={cn(
            "overflow-hidden rounded-[28px] bg-[#0f2438]/97 backdrop-blur-sm fade-in-up",
            isVisible && "visible"
          )}
        >
          <div className="grid gap-5 px-5 py-5 md:px-7 md:py-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
            <div>
              <span className="section-kicker border-white/15 bg-white/10 text-white">
                <Building2 className="h-4 w-4 text-amber-300" />
                Empresas
              </span>
              <h2 className="mt-4 text-3xl text-white md:text-4xl">
                Formación en inglés para equipos que necesitan resolver mejor
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100 md:text-lg">
                Diseñamos programas corporativos con diagnóstico inicial, contenidos a
                medida y seguimiento claro para RR. HH. y coordinación.
              </p>

              <div className="mt-5 grid gap-3 text-sm text-white sm:grid-cols-3">
                {[
                  "Clases in-company, virtuales o mixtas",
                  "Contenidos alineados al sector y al rol",
                  "Seguimiento simple para altas, cambios y avances",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/10 bg-white/12 px-4 py-3"
                  >
                    {item}
                  </div>
                ))}
              </div>

              <Button
                asChild
                size="lg"
                className="btn-shine mt-5 rounded-xl bg-[var(--accent)] font-bold text-[var(--accent-foreground)] hover:bg-[var(--accent-light)]"
              >
                <Link href="/empresas" className="cta-animate">
                  Ver programa corporativo
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </Link>
              </Button>
            </div>

            <div className="overflow-hidden rounded-[24px] border border-white/10">
              <img
                src={companyImage}
                alt="Capacitación de inglés para equipos profesionales"
                className="h-full min-h-[240px] w-full object-cover object-center"
              />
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
    <section id="contacto" className="page-band py-10 md:py-12">
      <div className="container">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div ref={ref} className={cn("slide-in-left", isVisible && "visible")}>
            <div className="section-shell h-full p-5 md:p-6">
              <span className="section-kicker">
                <Phone className="h-4 w-4" />
                Empezá hoy
              </span>
              <h2 className="mt-4 text-3xl text-slate-900 md:text-4xl">
                Contanos qué necesitás y te orientamos
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-700 md:text-lg">
                Completando el formulario podemos sugerirte el programa más adecuado según
                edad, nivel actual y objetivo.
              </p>

              <div className="mt-5 space-y-3">
                {[
                  ["Inscripción guiada", "Te orientamos según edad, nivel y objetivo."],
                  ["Respuesta clara", "Recibís una devolución simple para saber cómo seguir."],
                  ["Proceso ordenado", "Consulta, orientación y confirmación sin vueltas innecesarias."],
                ].map(([title, text]) => (
                  <div key={title} className="feature-tile flex gap-4 p-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xl text-slate-900">{title}</h3>
                      <p className="text-sm leading-6 text-slate-700">{text}</p>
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
        description="Instituto de inglés en Carapachay con una propuesta académica clara, recorridos concretos y una experiencia de consulta simple."
      />
      <HeroSection />
      <StatsBand />
      <LearningPathways />
      <AcademicStorySection />
      <BenefitsSection />
      <WhyChooseUsSection />
      <GallerySection />
      <TestimonialsCarousel />
      <EmpresasCTA />
      <ContactSection />
    </>
  );
}
