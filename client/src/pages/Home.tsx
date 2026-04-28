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
  Sparkles,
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
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80";

const learningTracks = [
  {
    icon: Users,
    title: "Primeros pasos",
    audience: "Infancias y preadolescentes",
    description:
      "Aprendizaje ludico, grupos chicos y acompanamiento cercano para que hablar ingles se vuelva natural desde el inicio.",
    chips: ["Desde 3 anos", "Juegos y proyectos", "Ritmo acompanado"],
    accent: "from-sky-500 to-cyan-500",
    soft: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    icon: BookOpen,
    title: "Trayecto academico",
    audience: "Adolescentes y adultos",
    description:
      "Cursos generales con foco en comunicacion, comprension y seguridad real para estudiar, viajar y trabajar.",
    chips: ["Todos los niveles", "Metodo comunicativo", "Horarios flexibles"],
    accent: "from-[#17324d] to-[#31557b]",
    soft: "bg-slate-100 text-slate-700 border-slate-200",
  },
  {
    icon: Award,
    title: "Metas certificadas",
    audience: "Cambridge y profesorados",
    description:
      "Preparacion orientada a objetivos concretos, con seguimiento docente y herramientas pensadas para rendir con confianza.",
    chips: ["FCE y CPE", "Ingreso a profesorados", "Seguimiento personalizado"],
    accent: "from-amber-500 to-orange-500",
    soft: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    icon: MessageSquare,
    title: "Fluidez aplicada",
    audience: "Conversacion y practica real",
    description:
      "Espacios para ganar soltura, vocabulario y confianza a traves de situaciones actuales y expresion activa.",
    chips: ["Speaking intensivo", "Grupos reducidos", "Temas actuales"],
    accent: "from-rose-500 to-orange-400",
    soft: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    icon: Building2,
    title: "Formacion para empresas",
    audience: "Equipos y profesionales",
    description:
      "Capacitacion in-company y programas a medida para quienes necesitan ingles con impacto laboral real.",
    chips: ["Business English", "Planes a medida", "Resultados medibles"],
    accent: "from-emerald-500 to-teal-500",
    soft: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    icon: Globe,
    title: "Recursos y apoyo",
    audience: "Aula expandida",
    description:
      "Material multimedial, apoyo adicional y una propuesta que combina calidez humana con herramientas actuales.",
    chips: ["Campus y recursos", "Acompaniamiento", "Practica extra"],
    accent: "from-violet-500 to-fuchsia-500",
    soft: "bg-violet-50 text-violet-700 border-violet-200",
  },
];

const educationalBenefits = [
  {
    icon: CheckCircle2,
    title: "Sin matricula",
    description: "Tu ingreso es mas simple: no pagas matricula para comenzar.",
  },
  {
    icon: Award,
    title: "Examenes sin cargo",
    description: "Las instancias internas y de nivelacion no agregan costos ocultos.",
  },
  {
    icon: Users,
    title: "Grupos reducidos",
    description: "Mas seguimiento, mejor ritmo de clase y espacio para participar.",
  },
  {
    icon: CalendarDays,
    title: "Horarios reales",
    description: "Turnos de manana, tarde y noche para sostener la cursada.",
  },
  {
    icon: GraduationCap,
    title: "Docentes especializados",
    description: "Profesores formados para ensenar con cercania y criterio academico.",
  },
  {
    icon: HeartHandshake,
    title: "Trato cercano",
    description: "Una experiencia educativa calida, profesional y facil de habitar.",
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
            <span className="section-kicker border-white/15 bg-white/10 text-white">
              <Sparkles className="h-4 w-4 text-amber-300" />
              Inspirado en academias y sitios educativos modernos
            </span>

            <h1 className="mt-6 text-4xl font-bold text-white md:text-6xl">
              <InlineEditable
                contentKey="hero_title"
                defaultValue="Una experiencia educativa que se siente viva desde el primer vistazo"
                as="span"
                className="text-white"
              />
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200 md:text-xl">
              <InlineEditable
                contentKey="hero_subtitle"
                defaultValue="Clases de ingles para ninos, adolescentes, adultos y empresas con una fachada mas academica, clara y cercana: imagen fuerte, buena jerarquia visual y confianza real."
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
                <a href="#cursos" className="cta-animate">
                  <InlineEditable
                    contentKey="hero_cta_primary"
                    defaultValue="Ver programas"
                    as="span"
                  />
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-xl border-white/30 bg-white/10 px-7 text-base text-white hover:bg-white/20"
              >
                <a href="#contacto">Hablar con un asesor</a>
              </Button>
            </div>

            <div className="mt-10 grid gap-3 text-sm text-white/90 sm:grid-cols-3">
              {[
                "Grupos reducidos y acompanamiento real",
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
            className="section-shell relative hidden overflow-hidden border-white/15 bg-white/10 p-6 text-white lg:block"
          >
            <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-amber-300/20 blur-3xl" />
            <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-sky-300/10 blur-2xl" />
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/65">
              NewSwindon
            </p>
            <h2 className="mt-3 text-3xl text-white">Senales de confianza</h2>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                ["35+", "anos de trayectoria"],
                ["1000+", "estudiantes formados"],
                ["50+", "empresas acompanadas"],
                ["4.9", "valoracion promedio"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-5"
                >
                  <div className="text-3xl font-extrabold text-amber-300">{value}</div>
                  <div className="mt-1 text-sm text-slate-200">{label}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/10 p-4 text-sm leading-6 text-slate-100">
              Sin matricula. Sin derecho de examen. Una propuesta que ordena mejor la informacion y pone la experiencia educativa al frente.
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
          <StatItem icon={Clock3} target={35} suffix="+" label="anos de experiencia" />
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
    <section id="cursos" className="page-band py-20 md:py-24">
      <div className="container">
        <div
          ref={ref}
          className={cn("mb-12 max-w-3xl fade-in-up", isVisible && "visible")}
        >
          <span className="section-kicker">
            <BookOpen className="h-4 w-4" />
            Programas ordenados por etapa
          </span>
          <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
            La misma propuesta, mejor organizada para que se entienda rapido
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Reagrupamos lo que ya tenia la pagina en trayectos mas claros, cercanos al estilo de institutos de ingles y sitios educativos con mejor jerarquia visual.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {learningTracks.map((track, index) => (
            <motion.article
              key={track.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07 }}
              className="course-card overflow-hidden"
            >
              <div className={cn("inline-flex rounded-2xl bg-gradient-to-r p-[1px]", track.accent)}>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white">
                  <track.icon className="h-6 w-6 text-[var(--primary)]" />
                </div>
              </div>
              <p className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                {track.audience}
              </p>
              <h3 className="mt-2 text-2xl text-slate-900">{track.title}</h3>
              <p className="mt-3 text-slate-600">{track.description}</p>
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
    <section id="nosotros" className="page-band py-20 md:py-24">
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
              Una academia con historia, pero presentada como una institucion actual
            </h2>
            <p className="mt-5 text-lg text-slate-600">
              La nueva disposicion toma referencias de homepages educativas con imagen principal, bloques de confianza, recorridos de aprendizaje y secciones mejor espaciadas. La idea es que la pagina se sienta mas seria, mas calida y mas relacionada con educacion desde el primer scroll.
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
              "slide-in-right space-y-5",
              isVisible && "visible"
            )}
          >
            <div className="section-shell overflow-hidden p-6 md:p-7">
              <div className="paper-grid rounded-[22px] border border-[rgba(23,50,77,0.08)] bg-[rgba(231,239,244,0.55)] p-6">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                  Perfil academico
                </p>
                <h3 className="mt-3 text-2xl text-slate-900">Lo que se quiere transmitir</h3>
                <div className="mt-5 space-y-4">
                  {[
                    ["95%", "aprox. en trayectos de examen"],
                    ["98%", "satisfaccion y permanencia"],
                    ["8", "max. alumnos por grupo"],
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

            <div className="section-shell grid gap-4 p-6">
              {[
                {
                  icon: Star,
                  title: "Ambiente confiable",
                  text: "Una estetica mas academica ayuda a que la propuesta se perciba profesional y cuidada.",
                },
                {
                  icon: CalendarDays,
                  title: "Informacion mejor jerarquizada",
                  text: "Los usuarios encuentran rapido programas, beneficios, empresas y contacto.",
                },
              ].map((item) => (
                <div key={item.title} className="feature-tile flex gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-lg text-slate-900">{item.title}</h4>
                    <p className="mb-0 text-sm text-slate-600">{item.text}</p>
                  </div>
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
            Beneficios que ahora tienen mas presencia visual
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Mantuvimos lo que ya existia, pero con una composicion mas limpia y una paleta que se siente mas de academia.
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
              <p className="mt-3 text-slate-600">{benefit.description}</p>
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
    <section id="empresas" className="page-band py-20 md:py-24">
      <div className="container">
        <div
          ref={ref}
          className={cn(
            "overflow-hidden rounded-[32px] bg-[#102235] fade-in-up",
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
                La propuesta corporativa tambien quedo mas clara y mas fuerte
              </h2>
              <p className="mt-5 max-w-2xl text-lg text-slate-200">
                Reubicamos la parte empresarial como un bloque premium dentro de la home, con una jerarquia visual consistente y acceso directo a la pagina especifica.
              </p>
            </div>

            <div className="section-shell border-white/10 bg-white/10 p-5 text-white">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["50+", "empresas"],
                  ["500+", "profesionales"],
                  ["30+", "anos de relacion"],
                  ["100%", "programas a medida"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-4 text-center"
                  >
                    <div className="text-2xl font-extrabold text-amber-300">{value}</div>
                    <div className="mt-1 text-xs uppercase tracking-[0.12em] text-slate-200/80">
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
                Un cierre mas claro para convertir mejor
              </h2>
              <p className="mt-5 text-lg text-slate-600">
                La seccion final ahora acompana mejor al formulario: explica rapido, da tranquilidad y mantiene la sensacion educativa del resto de la pagina.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  ["Inscripcion guiada", "Te orientamos segun edad, nivel y objetivo."],
                  ["Respuesta cercana", "Formulario simple y acceso directo para consultas."],
                  ["Experiencia consistente", "La misma identidad visual desde el hero hasta el contacto."],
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
