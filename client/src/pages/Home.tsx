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
  Globe,
  GraduationCap,
  HeartHandshake,
  MessageSquare,
  Phone,
  Star,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCounterAnimation, useScrollAnimation } from "@/hooks/useScrollAnimation";
import { InlineEditable } from "@/components/InlineEditable";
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

const learningTracks = [
  {
    icon: Users,
    title: "Inglés para Niños",
    audience: "Infancias y preadolescentes",
    description:
      "Desde los 3 años, con metodología lúdica y grupos reducidos para un aprendizaje natural y divertido.",
    chips: ["Desde 3 años", "Metodología lúdica", "Grupos reducidos"],
    accent: "from-sky-500 to-cyan-500",
    soft: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    icon: BookOpen,
    title: "Inglés General",
    audience: "Adolescentes y adultos",
    description:
      "Cursos para jóvenes y adultos de todos los niveles, con enfoque comunicativo y práctico.",
    chips: ["Todos los niveles", "Enfoque comunicativo", "Horarios flexibles"],
    accent: "from-[#1e3a5f] to-[#0f3460]",
    soft: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    icon: Award,
    title: "Exámenes Cambridge",
    audience: "Cambridge y profesorados",
    description:
      "Preparación intensiva para First Certificate (FCE) y Proficiency (CPE) con alto índice de aprobación.",
    chips: ["First Certificate", "Proficiency", "95% aprobación"],
    accent: "from-amber-500 to-orange-500",
    soft: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    icon: MessageSquare,
    title: "Taller de Conversación",
    audience: "Conversacion y practica real",
    description:
      "Práctica intensiva para ganar fluidez y confianza al hablar inglés en contextos reales.",
    chips: ["Práctica intensiva", "Grupos pequeños", "Temas actuales"],
    accent: "from-rose-500 to-orange-400",
    soft: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    icon: GraduationCap,
    title: "Ingreso a Profesorado",
    audience: "Cambridge y profesorados",
    description:
      "Preparación completa para el ingreso a carreras de profesorado y traductorado de inglés.",
    chips: ["Profesorado", "Traductorado", "Preparación integral"],
    accent: "from-violet-500 to-fuchsia-500",
    soft: "bg-violet-50 text-violet-700 border-violet-200",
  },
  {
    icon: Building2,
    title: "Inglés Corporativo",
    audience: "Equipos y profesionales",
    description:
      "Programas personalizados para empresas. Más de 30 años de experiencia in-company.",
    chips: ["In-company", "A medida", "30+ años"],
    accent: "from-emerald-500 to-teal-500",
    soft: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

const educationalBenefits = [
  {
    icon: CheckCircle2,
    title: "Sin matrícula",
    description: "Inscribite sin pagar matrícula y comenzá el cursado sin barreras.",
  },
  {
    icon: Award,
    title: "Exámenes sin cargo",
    description: "Instancias de nivelación y evaluaciones internas sin costo adicional.",
  },
  {
    icon: Users,
    title: "Grupos reducidos",
    description: "Cupos limitados para garantizar participación y seguimiento docente.",
  },
  {
    icon: CalendarDays,
    title: "Horarios flexibles",
    description: "Turnos mañana, tarde y noche para adaptar la cursada a tu agenda.",
  },
  {
    icon: GraduationCap,
    title: "Docentes especializados",
    description: "Profesores con formación didáctica y foco en comunicación real.",
  },
  {
    icon: HeartHandshake,
    title: "Acompañamiento",
    description: "Seguimiento académico personalizado durante todo el trayecto.",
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

      <div className="container relative z-10 py-14 md:py-20 lg:py-24">
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.1fr)_380px]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <h1 className="mt-6 text-4xl font-bold text-white md:text-6xl">
              <InlineEditable
                contentKey="hero_title"
                defaultValue="Aprendé inglés para estudiar, viajar y trabajar con confianza"
                as="span"
                className="text-white"
              />
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200 md:text-xl">
              <InlineEditable
                contentKey="hero_subtitle"
                defaultValue="Programas para niños, adolescentes, adultos y empresas. Metodología comunicativa, seguimiento docente y recursos digitales para aprender de forma efectiva."
                as="span"
                className="text-slate-200"
              />
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="btn-shine rounded-xl bg-[var(--accent)] px-7 text-base font-bold text-[var(--accent-foreground)] hover:bg-[var(--accent-light)]"
              >
                <a href="#contacto" className="cta-animate">
                  <InlineEditable
                    contentKey="hero_cta_primary"
                    defaultValue="Inscribite ahora"
                    as="span"
                  />
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </a>
              </Button>
            </div>

            <div className="mt-10 grid gap-3 text-sm text-white/90 sm:grid-cols-3">
              {[
                "Grupos reducidos y acompañamiento real",
                "Horarios flexibles y enfoque comunicativo",
                "Trayectos para familias, alumnos y empresas",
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
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="section-shell relative hidden overflow-hidden border-white/15 bg-white/10 p-6 text-slate-900 lg:block"
          >
            <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-amber-300/20 blur-3xl" />
            <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-sky-300/10 blur-2xl" />
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-700">
              NewSwindon
            </p>
            <h2 className="mt-3 text-3xl text-slate-900">Señales de confianza</h2>
            <div className="mt-6 grid grid-cols-2 gap-4">
                {[
                  ["35+", "años de trayectoria"],
                  ["1000+", "estudiantes formados"],
                  ["50+", "empresas acompañadas"],
                  ["4.9", "valoración promedio"],
                ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-5"
                >
                  <div className="text-3xl font-extrabold text-amber-300">{value}</div>
                    <div className="mt-1 text-sm text-slate-600 font-medium">{label}</div>
                </div>
              ))}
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
          <StatItem icon={Clock3} target={35} suffix="+" label="años de experiencia" />
          <StatItem icon={Users} target={1000} suffix="+" label="alumnos acompanados" />
          <StatItem icon={Building2} target={50} suffix="+" label="empresas asociadas" />
        </div>
      </div>
    </section>
  );
}

function LearningPathways() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.12 });

  return (
    <section id="cursos" className="page-band py-20 md:py-24 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="deco-circle deco-circle-1" />
      <div className="deco-circle deco-circle-2" />
      <div className="deco-circle deco-circle-3" />
      
      <div className="container relative z-10">
        <div
          ref={ref}
          className={cn("mb-16 max-w-3xl fade-in-up text-center mx-auto", isVisible && "visible")}
        >
          <span className="section-kicker">
            <BookOpen className="h-4 w-4" />
            Programas ordenados por etapa
          </span>
          <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
            Trayectos por etapa: desde primeros pasos hasta certificaciones
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-slate-600 mx-auto">
            Programas diseñados por edad y objetivo: comenzá desde nivel inicial, fortalecé tu comunicación o preparate para exámenes internacionales.
          </p>
        </div>

        {/* Featured course - larger, centered */}
        <div className="mb-12">
          <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="course-card max-w-4xl mx-auto p-8 md:p-10 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 opacity-10">
              <img
                src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=400&q=80"
                alt=""
                className="w-full h-full object-cover rounded-bl-full"
              />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1e3a5f] to-[#0f3460] text-white shadow-lg">
                  <BookOpen className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#1e3a5f]">
                    Adolescentes y adultos
                  </p>
                  <h3 className="text-3xl font-bold text-slate-900">Inglés General</h3>
                </div>
              </div>
              <p className="mt-6 text-lg text-slate-700 max-w-2xl">
                Cursos para jóvenes y adultos de todos los niveles, con enfoque comunicativo y práctico. Desarrollá las cuatro habilidades: speaking, listening, reading y writing.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {["Todos los niveles", "Enfoque comunicativo", "Horarios flexibles"].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        </div>

        {/* Other courses in a staggered grid */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {learningTracks.filter(t => t.title !== "Inglés General").map((track, index) => (
            <motion.article
              key={track.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="course-card group"
            >
              <div className="relative">
                <div className={cn("inline-flex rounded-2xl bg-gradient-to-r p-[1px]", track.accent)}>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white">
                    <track.icon className="h-6 w-6 text-[var(--primary)]" />
                  </div>
                </div>
                {/* Decorative corner accent */}
                <div className={cn("absolute -top-1 -right-1 w-8 h-8 rounded-full opacity-20 bg-gradient-to-br", track.accent)} />
              </div>
              <p className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-slate-600">
                {track.audience}
              </p>
              <h3 className="mt-2 text-2xl text-slate-900 group-hover:text-[var(--accent)] transition-colors">
                {track.title}
              </h3>
              <p className="mt-3 text-slate-700">{track.description}</p>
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
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AcademicStorySection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.2 });

  const pillars = [
    "Profesores especializados y seguimiento cercano",
    "Metodologia comunicativa con ritmo sostenido",
    "Aulas, recursos y experiencias para distintas edades",
    "Trayectorias que buscan aprendizaje real, no solo presencia",
  ];

  return (
    <section id="nosotros" className="page-band py-20 md:py-24 relative">
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <img src={bgImage1} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div
            ref={ref}
            className={cn(
              "section-shell overflow-hidden p-8 md:p-10 slide-in-left",
              isVisible && "visible"
            )}
          >
            <span className="section-kicker">
              <GraduationCap className="h-4 w-4" />
              Sobre nosotros
            </span>
            <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
              Institución con trayectoria y enfoque actual
            </h2>
            <p className="mt-5 text-lg text-slate-600">
              Combinamos 35 años de experiencia con metodología comunicativa y recursos digitales para que el aprendizaje sea efectivo y medible.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {pillars.map((pillar) => (
                <div
                  key={pillar}
                  className="feature-tile flex items-start gap-3 bg-white/90"
                >
                  <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-[var(--primary)]">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <p className="mb-0 text-sm font-semibold text-slate-700">{pillar}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className={cn(
              "slide-in-right",
              isVisible && "visible"
            )}
          >
            <div className="section-shell overflow-hidden p-6 md:p-7">
              <div className="paper-grid rounded-[22px] border border-[rgba(23,50,77,0.08)] bg-[rgba(231,239,244,0.55)] p-6">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                  Perfil académico
                </p>
                <h3 className="mt-3 text-2xl text-slate-900">Resultados que importan</h3>
                <div className="mt-5 space-y-4">
                  {[
                    ["95%", "aprox. en trayectos de examen"],
                    ["98%", "satisfacción y permanencia"],
                    ["8", "máx. alumnos por grupo"],
                  ].map(([value, label]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/80 px-4 py-4"
                    >
                      <span className="text-sm text-slate-600">{label}</span>
                      <span className="text-2xl font-extrabold text-[var(--accent-dark)]">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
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
    <section id="beneficios" className="page-band py-20 md:py-24">
      <div className="container">
        <div
          ref={ref}
          className={cn("mb-12 text-center fade-in-up", isVisible && "visible")}
        >
          <span className="section-kicker">
            <HeartHandshake className="h-4 w-4" />
            Por que elegirnos
          </span>
          <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
            Beneficios que impulsan tu aprendizaje
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Sin matrícula, exámenes de nivel sin cargo, grupos reducidos y seguimiento docente: todo pensado para que avances con confianza.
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
    <section id="empresas" className="page-band py-20 md:py-24 relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <img src={bgImage2} alt="" className="w-full h-full object-cover" />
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
                Soluciones corporativas a medida
              </h2>
              <p className="mt-5 max-w-2xl text-lg text-slate-200">
                Programas para empresas: diagnóstico, formación a medida y reportes para RRHH.
              </p>
            </div>

            <div className="section-shell border-white/10 bg-white/10 p-5 text-slate-900">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["50+", "empresas"],
                  ["500+", "profesionales"],
                  ["30+", "años"],
                  ["100%", "a medida"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-4 text-center"
                  >
                    <div className="text-2xl font-extrabold text-amber-300">{value}</div>
                    <div className="mt-1 text-xs uppercase tracking-[0.12em] text-slate-700 font-medium">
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
                Contacto
              </span>
              <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
                Contactate y empezá tu inscripción
              </h2>
              <p className="mt-5 text-lg text-slate-600">
                Completá el formulario y uno de nuestros asesores te orientará sobre el programa ideal según tu edad y objetivo.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  ["Inscripción guiada", "Te orientamos según edad, nivel y objetivo."],
                  ["Respuesta rápida", "Formulario simple y respuesta en 24-48 horas."],
                  ["Proceso transparente", "Formulario claro, seguimiento y confirmación de inscripción."],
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
        description="Academia de ingles en Carapachay con una fachada visual mas educativa: programas ordenados, imagen principal, beneficios claros y contacto simple."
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
