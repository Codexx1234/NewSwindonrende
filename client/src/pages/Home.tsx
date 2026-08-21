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
import { WaveDivider } from "@/components/WaveDivider";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { MapView } from "@/components/Map";
import { trpc } from "@/lib/trpc";

const heroImage =
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80";

const bgImage1 =
  "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1400&q=80";

const bgImage3 =
  "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1200&q=80";

const bgImage4 =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80";

const companyImage =
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80";

const coursePaths = [
  {
    eyebrow: "Inglés para niños",
    title: "Primer contacto con el idioma",
    description:
      "Clases lúdicas y grupos reducidos para empezar con confianza, hábitos de cursada y acompañamiento cercano.",
    highlight: "Desde los 3 años",
  },
  {
    eyebrow: "Base sólida y continuidad",
    title: "Inglés general",
    description:
      "Cursos por nivel para adolescentes y adultos con trabajo equilibrado de speaking, listening, reading y writing.",
    highlight: "Todos los niveles",
  },
  {
    eyebrow: "Práctica real",
    title: "Conversación y fluidez",
    description:
      "Encuentros para ganar soltura, ampliar vocabulario y usar el idioma con más naturalidad en situaciones cotidianas.",
    highlight: "Grupos pequeños",
  },
  {
    eyebrow: "Cambridge",
    title: "Exámenes internacionales",
    description:
      "Preparación con simulacros, devoluciones y estrategia para rendir con más seguridad y mejor criterio.",
    highlight: "FCE y CPE",
  },
  {
    eyebrow: "Profesorado y traductorado",
    title: "Formación académica",
    description:
      "Trabajo específico de comprensión, escritura y expresión oral para ingresar con una base más sólida.",
    highlight: "Ingreso a profesorado",
  },
  {
    eyebrow: "Equipos y profesionales",
    title: "Inglés para trabajo",
    description:
      "Programas a medida para reuniones, presentaciones, clientes y necesidades concretas del ámbito laboral.",
    highlight: "Capacitación corporativa",
  },
] as const;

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

const heroAudienceCards = [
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
] as const;

const whyChooseUsCards = [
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
] as const;

function HeroSection() {
  const { data: address } = trpc.settings.get.useQuery({ key: "site_address" });
  const { data: latitude } = trpc.settings.get.useQuery({ key: "site_latitude" });
  const { data: longitude } = trpc.settings.get.useQuery({ key: "site_longitude" });
  const displayAddress = address || "Carapachay, Buenos Aires, Argentina";
  const mapLatitude = latitude ? Number(latitude) : undefined;
  const mapLongitude = longitude ? Number(longitude) : undefined;

  return (
    <section id="inicio" className="relative overflow-hidden border-b border-white/10 bg-[#0f2438]">
      <div className="absolute inset-0">
        <ResponsiveImage
          src={heroImage}
          alt="Estudiantes en una clase colaborativa"
          width={1400}
          height={900}
          sizes="100vw"
          className="h-full w-full object-cover object-center"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(7,19,31,0.96),rgba(7,19,31,0.84)_55%,rgba(7,19,31,0.90))]" />
      </div>

      <div className="container relative z-10 py-8 md:py-10 lg:py-12">
        <div className="grid items-end gap-5 lg:grid-cols-[minmax(0,1.06fr)_320px]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="section-kicker border-white/18 !bg-slate-950/58 !text-white shadow-lg shadow-slate-950/20 backdrop-blur-md font-handwriting text-lg px-4 py-2 rotate-[-2deg]">
              <BookOpen className="h-4 w-4 text-amber-300" />
              Instituto de inglés en Carapachay
            </span>

            <h1 className="mt-4 max-w-2xl text-4xl font-bold text-white md:text-5xl xl:text-[3.45rem] xl:leading-[1.02] drop-shadow-md">
              Inglés que acompaña cada etapa con una propuesta más clara
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-50 md:text-lg">
              Desde los primeros pasos hasta exámenes internacionales o programas para
              empresas, ordenamos el aprendizaje para que avanzar sea concreto y sostenible.
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200 md:text-base">
              <span className="font-semibold text-amber-200">Orientación inicial:</span>{' '}
              te ayudamos a elegir el programa según tu etapa, nivel y objetivo.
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
                className="rounded-xl border-white/28 bg-slate-950/62 px-7 text-base font-semibold text-white backdrop-blur-md hover:bg-slate-950/72 hover:text-white"
              >
                <a href="#cursos">Ver programas</a>
              </Button>
            </div>

            <div className="mt-6 grid gap-3 text-sm text-white sm:grid-cols-3">
              {heroHighlights.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/14 bg-slate-950/48 px-4 py-3 backdrop-blur-md"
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
            className="note-card min-w-0 bg-[var(--secondary)] text-[var(--secondary-foreground)] p-5"
          >
            <div className="relative z-10">
              <div className="polaroid-frame mb-4 mx-auto w-full max-w-[280px]">
                <ResponsiveImage
                  src={bgImage3}
                  alt="Clase de inglés con trabajo guiado"
                  width={1200}
                  height={800}
                  sizes="(min-width: 768px) 280px, 100vw"
                  className="h-36 w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                />
                <p className="font-handwriting text-center mt-2 text-gray-700 text-lg">Nuestros alumnos</p>
              </div>

              <p className="mt-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-dark)]">
                Cómo empezar
              </p>
              <h2 className="mt-2 text-2xl font-bold font-serif text-[var(--foreground)]">Elegí el formato según tu etapa y objetivo</h2>

              <div className="mt-4 space-y-3">
                {heroAudienceCards.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[var(--primary)]/20 bg-white/50 px-4 py-3 hover:bg-white/80 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-[var(--foreground)]">{item.title}</h3>
                        <p className="mt-1 text-sm text-[var(--foreground)]/80">{item.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div id="ubicacion" className="mt-5 border-t border-[var(--primary)]/15 pt-4">
                <MapView address={displayAddress} lat={mapLatitude} lng={mapLongitude} compact className="shadow-lg shadow-slate-900/10" />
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
  const { count, ref } = useCounterAnimation<HTMLDivElement>(target, 2200);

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
    <section id="cursos" className="page-band relative overflow-hidden py-10 md:py-16 bg-[#faf8f5]">
      <WaveDivider position="top" color="#004d80" />
      <div className="blob-bg w-[400px] h-[400px] organic-shape top-[-100px] left-[-100px]" />
      <div className="blob-bg w-[300px] h-[300px] organic-shape bottom-[-50px] right-[-50px] bg-[var(--decorative-light)]" />

      <div className="container relative z-10 mt-8">
        <div ref={ref} className={cn("mx-auto max-w-3xl text-center fade-in-up", isVisible && "visible")}>
          <span className="section-kicker font-handwriting text-lg rotate-[-2deg] inline-block shadow-md">
            <BookOpen className="h-4 w-4 mr-2" />
            Programas
          </span>
          <h2 className="mt-4 text-3xl text-slate-900 md:text-4xl">
            Elegí el programa según el objetivo que querés resolver
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-700 md:text-lg">
            Reordenamos la propuesta para que sea más simple identificar por dónde empezar,
            qué curso te conviene y qué recorrido tiene más sentido para vos.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {coursePaths.map((path, index) => (
            <motion.article
              key={path.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: index * 0.06 }}
              className="note-card"
            >
              <p className="text-sm font-handwriting font-bold tracking-widest text-[var(--accent-dark)] uppercase">
                {path.eyebrow}
              </p>
              <h3 className="mt-3 text-2xl font-serif font-bold text-[var(--secondary-foreground)]">{path.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-700 md:text-[0.97rem]">
                {path.description}
              </p>
              <div className="mt-4 inline-flex rounded-full border border-[rgba(15,43,70,0.12)] bg-[rgba(15,43,70,0.04)] px-3 py-1 text-xs font-semibold text-slate-700">
                {path.highlight}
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
    <section id="nosotros" className="page-band relative overflow-hidden py-10 md:py-16">
      <WaveDivider position="top" color="#faf8f5" />
      <div className="absolute right-0 top-10 h-64 w-64 organic-shape bg-[var(--decorative-light)]/20 blur-2xl" />
      <div className="container mt-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:items-center">
          <div className={cn("slide-in-left", isVisible && "visible")}>
            <div className="polaroid-frame relative rotate-[-3deg] z-10 mx-auto max-w-[500px]">
              <ResponsiveImage
                src={bgImage4}
                alt="Clase de inglés con trabajo en grupo"
                width={1200}
                height={800}
                sizes="(min-width: 768px) 500px, 100vw"
                className="h-[300px] md:h-[400px] w-full object-cover object-center"
                loading="lazy"
                decoding="async"
              />
              <p className="font-handwriting text-center mt-4 text-gray-700 text-xl font-bold">Aprender compartiendo</p>

              <div className="absolute -right-6 -bottom-6 note-card p-3 rotate-[10deg] shadow-lg max-w-[200px]">
                <p className="font-handwriting text-lg text-center leading-tight">¡Más de 35 años enseñando!</p>
              </div>
            </div>
          </div>

          <div
            ref={ref}
            className={cn("relative p-4 md:p-5 slide-in-right", isVisible && "visible")}
          >
            <div className="absolute -left-12 -top-12 h-40 w-40 organic-shape bg-[var(--accent-light)]/20 blur-2xl z-[-1]" />
            <div className="relative">
              <span className="section-kicker font-handwriting text-xl rotate-[-1deg] inline-block mb-2 !bg-[var(--accent)] !text-white shadow-md">
                <GraduationCap className="h-4 w-4 mr-2" />
                Nuestra propuesta
              </span>
              <h2 className="mt-3 text-3xl font-serif font-bold text-[var(--foreground)] md:text-4xl">
                Aprender con continuidad cambia el resultado
              </h2>
              <p className="mt-4 text-base leading-7 text-[var(--muted-foreground)] md:text-lg">
                En NewSwindon el inglés se trabaja con criterio académico y cercanía docente.
                El objetivo es sostener un proceso claro para usar el idioma con más seguridad.
              </p>

              <div className="mt-6 grid gap-4">
                {teachingPillars.map((pillar) => (
                  <div key={pillar.title} className="flex items-start gap-4 p-4 rounded-xl bg-white shadow-sm border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                    <div className="mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-[var(--primary)]">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold font-serif text-[var(--foreground)]">{pillar.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-[var(--muted-foreground)]">{pillar.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  "Evaluación inicial para ubicarte mejor desde el comienzo.",
                  "Preparación para Cambridge, carreras y contextos laborales.",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-xl bg-[var(--primary)]/5 px-4 py-3 text-sm font-medium text-[var(--primary-dark)]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" />
                    {item}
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

function BenefitsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="beneficios" className="page-band relative overflow-hidden py-10 md:py-16 bg-[var(--primary)]">
      <WaveDivider position="top" color="#ffffff" />
      <div className="absolute left-10 top-12 h-64 w-64 organic-shape bg-white/5 blur-3xl" />
      <div className="container mt-8">
        <div ref={ref} className={cn("mb-10 text-center fade-in-up", isVisible && "visible")}>
          <span className="section-kicker font-handwriting text-lg rotate-[2deg] inline-block mb-2 !bg-[var(--secondary)] !text-[var(--secondary-foreground)] shadow-md">
            <HeartHandshake className="h-4 w-4 mr-2" />
            Elegir bien
          </span>
          <h2 className="mt-4 text-3xl font-serif font-bold text-white md:text-5xl">
            Condiciones claras para sostener la cursada
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-white/80 md:text-lg">
            La experiencia mejora cuando inscribirte, organizar horarios y seguir el ritmo
            es simple desde el inicio.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {educationalBenefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="note-card"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[var(--primary)] shadow-sm mb-4">
                <benefit.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold font-serif text-[var(--secondary-foreground)]">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--secondary-foreground)]/80 md:text-base">{benefit.description}</p>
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
            Razones concretas para elegir una cursada bien acompañada
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-700 md:text-lg">
            Combinamos experiencia docente, seguimiento real y recursos útiles para que el
            aprendizaje tenga continuidad.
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
    <section id="empresas" className="page-band relative overflow-hidden bg-[#9f5427] py-12 md:py-20">
      <WaveDivider position="top" color="#ffffff" />
      <div className="absolute inset-0 opacity-20 mix-blend-overlay pointer-events-none">
        <ResponsiveImage
          src={companyImage}
          alt=""
          width={1200}
          height={800}
          sizes="100vw"
          className="h-full w-full object-cover object-center grayscale"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="container relative z-10 mt-8">
        <div
          ref={ref}
          className={cn(
            "note-card border border-white/20 bg-[#0f2b46] text-slate-50 shadow-2xl shadow-slate-950/20 fade-in-up",
            isVisible && "visible"
          )}
          style={{ backgroundColor: "#0f2b46" }}
        >
          <div className="grid gap-6 p-2 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
            <div>
              <span className="section-kicker border-white/18 !bg-white/10 !text-white font-handwriting text-lg rotate-[-1deg] inline-block mb-2">
                <Building2 className="h-4 w-4 text-[var(--secondary)] mr-2" />
                Empresas
              </span>
              <h2 className="mt-2 text-3xl font-serif font-bold text-[#f8fbff] md:text-5xl">
                Formación en inglés para equipos que necesitan resolver mejor
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100 md:text-lg">
                Diseñamos programas corporativos con diagnóstico inicial, contenidos a
                medida y seguimiento claro para RR. HH. y coordinación.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  "Clases in-company, virtuales o mixtas",
                  "Contenidos alineados al sector y al rol",
                  "Seguimiento simple para altas, cambios y avances",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/20 bg-slate-950/55 px-4 py-3 text-sm font-medium leading-6 text-slate-50 shadow-inner shadow-white/5"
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

            <div className="overflow-hidden rounded-[22px] border border-white/12">
              <ResponsiveImage
                src={companyImage}
                alt="Capacitación de inglés para equipos profesionales"
                width={1200}
                height={800}
                sizes="(min-width: 1024px) 300px, 100vw"
                className="h-full min-h-[210px] w-full object-cover object-center"
                loading="lazy"
                decoding="async"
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
    <section id="contacto" className="page-band relative py-10 md:py-16 overflow-hidden">
      <WaveDivider position="top" color="#ffffff" />
      <div className="absolute left-[-100px] top-[100px] w-[300px] h-[300px] organic-shape bg-[var(--secondary)]/30 blur-3xl z-[-1]" />

      <div className="container mt-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center">
          <div ref={ref} className={cn("slide-in-left", isVisible && "visible")}>
            <div className="relative p-4 md:p-5">
              <span className="section-kicker font-handwriting text-xl rotate-[-2deg] inline-block mb-2 !bg-[var(--accent)] !text-white shadow-md">
                <Phone className="h-4 w-4 mr-2" />
                Empezá hoy
              </span>
              <h2 className="mt-3 text-3xl font-serif font-bold text-[var(--foreground)] md:text-5xl">
                Contanos qué necesitás y te orientamos
              </h2>
              <p className="mt-4 text-base leading-7 text-[var(--muted-foreground)] md:text-lg">
                Completando el formulario podemos sugerirte el programa más adecuado según
                edad, nivel actual y objetivo.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  ["Inscripción guiada", "Te orientamos según edad, nivel y objetivo."],
                  ["Respuesta clara", "Recibís una devolución simple para saber cómo seguir."],
                  ["Proceso ordenado", "Consulta, orientación y confirmación sin vueltas innecesarias."],
                ].map(([title, text]) => (
                  <div key={title} className="flex gap-4 p-4 bg-white rounded-xl shadow-sm border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-[var(--primary)]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold font-serif text-[var(--foreground)]">{title}</h3>
                      <p className="text-sm leading-6 text-[var(--muted-foreground)]">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={cn("slide-in-right relative", isVisible && "visible")}>
            <div className="absolute -right-10 -bottom-10 h-[200px] w-[200px] organic-shape bg-[var(--decorative-light)]/20 blur-2xl z-[-1]" />
            <div className="note-card bg-white p-6 md:p-8">
              <p className="font-handwriting text-center text-xl mb-4 text-[var(--primary)] rotate-[-1deg]">¡Dejanos tus datos!</p>
              <ContactForm />
            </div>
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
        title="Academia de Inglés en Carapachay"
        description="Aprendé inglés en NewSwindon, academia de Carapachay con grupos reducidos, clases para todas las edades y preparación para exámenes Cambridge."
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'LanguageSchool',
          name: 'NewSwindon English Academy',
          url: 'https://newswindon.com',
          description: 'Academia de inglés en Carapachay con programas para todas las edades, exámenes internacionales y empresas.',
          email: 'swindoncollege2@gmail.com',
          telephone: '+54 9 11 3070-7350',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Carapachay',
            addressRegion: 'Buenos Aires',
            addressCountry: 'AR',
          },
          areaServed: 'Carapachay, Buenos Aires, Argentina',
        }}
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
