import type { ElementType } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Globe,
  Handshake,
  Mail,
  Phone,
  Sparkles,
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

const services = [
  {
    icon: Briefcase,
    title: "Business English",
    description:
      "Entrenamiento para reuniones, presentaciones, negociacion y comunicacion profesional.",
  },
  {
    icon: Globe,
    title: "Ingles tecnico",
    description:
      "Contenidos adaptados al rubro y al vocabulario especifico que usa cada equipo.",
  },
  {
    icon: Users,
    title: "Clases grupales",
    description:
      "Equipos pequenos, objetivos comunes y dinamica de clase sostenida.",
  },
  {
    icon: Target,
    title: "Coaching individual",
    description:
      "Trayectos uno a uno para puestos clave, lideres y necesidades puntuales.",
  },
  {
    icon: TrendingUp,
    title: "Seguimiento y reportes",
    description:
      "Diagnostico inicial, objetivos y avances visibles para RRHH y coordinacion.",
  },
  {
    icon: Award,
    title: "Preparacion certificada",
    description:
      "Programas orientados a evaluaciones internacionales y metas concretas.",
  },
];

const process = [
  {
    step: "01",
    title: "Diagnostico",
    description: "Relevamos nivel, objetivos y contexto real de uso del idioma.",
    icon: Target,
  },
  {
    step: "02",
    title: "Propuesta",
    description: "Armamos un programa con modalidad, frecuencia y objetivos claros.",
    icon: Briefcase,
  },
  {
    step: "03",
    title: "Capacitacion",
    description: "Implementamos clases a medida con docentes y recursos pertinentes.",
    icon: Users,
  },
  {
    step: "04",
    title: "Medicion",
    description: "Evaluamos progreso y ajustamos para sostener resultados.",
    icon: TrendingUp,
  },
];

const businessBenefits = [
  "Programas 100% personalizados segun objetivos",
  "Modalidad in-company o en nuestras instalaciones",
  "Horarios flexibles para cada sector",
  "Docentes especializados en ingles profesional",
  "Material didactico incluido",
  "Informes periodicos para seguimiento interno",
  "Evaluaciones de nivel sin cargo",
  "Experiencia sostenida con empresas hace mas de 30 anos",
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
          alt="Equipo profesional en una capacitacion"
          className="h-full w-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
      </div>

      <div className="container relative z-10 py-16 md:py-20 lg:py-24">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="section-kicker border-white/15 bg-white/10 text-white">
              <Sparkles className="h-4 w-4 text-amber-300" />
              Capacitacion corporativa
            </span>
            <h1 className="mt-6 text-4xl text-white md:text-6xl">
              Ingles para empresas con una presentacion mas solida y profesional
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200 md:text-xl">
              Reorganizamos esta pagina para que se entienda rapido: que hacen, como trabajan, que beneficios tienen y como pedir una propuesta.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="btn-shine rounded-xl bg-[var(--accent)] px-7 text-base font-bold text-[var(--accent-foreground)] hover:bg-[var(--accent-light)]"
              >
                <a href="#contacto-empresas" className="cta-animate">
                  Solicitar propuesta
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-xl border-white/30 bg-white/10 px-7 text-base text-white hover:bg-white/20"
              >
                <a href="tel:+5491130707350">Llamar ahora</a>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="section-shell hidden border-white/10 bg-white/10 p-6 text-white lg:block"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/60">
              Enfoque
            </p>
            <h2 className="mt-3 text-3xl text-white">Socio de aprendizaje</h2>
            <div className="mt-6 space-y-3">
              {[
                "Programas adaptados al uso real del idioma",
                "Reportes para RRHH y coordinacion",
                "Mas de 30 anos de vinculo con empresas",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-4 text-sm text-slate-100"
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
    <section className="page-band py-10">
      <div className="container">
        <div
          ref={ref}
          className={cn(
            "section-shell grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-4 fade-in-up",
            isVisible && "visible"
          )}
        >
          <StatCard icon={Award} target={30} suffix="+" label="anos con empresas" />
          <StatCard icon={Building2} target={50} suffix="+" label="empresas capacitadas" />
          <StatCard icon={Users} target={500} suffix="+" label="profesionales formados" />
          <StatCard icon={TrendingUp} target={100} suffix="%" label="acompanamiento" />
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="page-band py-20 md:py-24">
      <div className="container">
        <div
          ref={ref}
          className={cn("mb-12 max-w-3xl fade-in-up", isVisible && "visible")}
        >
          <span className="section-kicker">
            <Briefcase className="h-4 w-4" />
            Servicios
          </span>
          <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
            Soluciones a medida para equipos que necesitan avanzar de verdad
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            La pagina ahora presenta cada servicio con una lectura mucho mas directa, sin quitar nada de lo importante.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service, index) => (
            <motion.article
              key={service.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="feature-tile"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                <service.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-2xl text-slate-900">{service.title}</h3>
              <p className="mt-3 text-slate-600">{service.description}</p>
            </motion.article>
          ))}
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
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div
            ref={ref}
            className={cn("section-shell p-8 md:p-10 slide-in-left", isVisible && "visible")}
          >
            <span className="section-kicker">
              <Handshake className="h-4 w-4" />
              Por que elegirnos
            </span>
            <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
              La relacion de largo plazo se convierte en un argumento visual fuerte
            </h2>
            <p className="mt-5 text-lg text-slate-600">
              Tomamos lo que la pagina ya contaba sobre confianza y permanencia, y lo convertimos en una seccion mas clara, academica y creible.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {businessBenefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, x: -10 }}
                  animate={isVisible ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: index * 0.05 }}
                  className="feature-tile flex items-start gap-3"
                >
                  <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-[var(--primary)]">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <p className="mb-0 text-sm font-semibold text-slate-700">{benefit}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className={cn("slide-in-right space-y-5", isVisible && "visible")}>
            <div className="section-shell overflow-hidden bg-[#102235] p-7 text-white">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-amber-300">
                <Handshake className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-3xl text-white">Compromiso real</h3>
              <p className="mt-3 text-slate-200">
                Mas que proveedor, la pagina presenta a NewSwindon como socio de formacion que entiende objetivos, tiempos y cultura de cada empresa.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {[
                  ["30+", "anos"],
                  ["50+", "empresas"],
                  ["500+", "alumnos"],
                  ["100%", "dedicacion"],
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
            </div>

            <div className="section-shell p-6">
              <div className="feature-tile flex gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg text-slate-900">Implementacion flexible</h4>
                  <p className="mb-0 text-sm text-slate-600">
                    El contenido se reorganizo para dejar muy visible la adaptacion horaria, de modalidad y de objetivos.
                  </p>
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
        <div
          ref={ref}
          className={cn("mb-12 text-center fade-in-up", isVisible && "visible")}
        >
          <span className="section-kicker">
            <TrendingUp className="h-4 w-4" />
            Proceso
          </span>
          <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
            Como trabajamos
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Ordenamos el recorrido en cuatro pasos para que la propuesta se lea rapido y con confianza.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-4">
          {process.map((item, index) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="relative"
            >
              <div className="feature-tile h-full">
                <div className="flex items-center gap-3">
                  <span className="text-4xl font-black text-slate-200">{item.step}</span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                    <item.icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="mt-5 text-2xl text-slate-900">{item.title}</h3>
                <p className="mt-3 text-slate-600">{item.description}</p>
              </div>
              {index < process.length - 1 && (
                <div className="absolute right-[-12px] top-1/2 hidden -translate-y-1/2 rounded-full border border-[rgba(23,50,77,0.08)] bg-white p-2 lg:block">
                  <ChevronRight className="h-4 w-4 text-[var(--primary)]" />
                </div>
              )}
            </motion.div>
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
                Contacto
              </span>
              <h2 className="mt-5 text-3xl text-slate-900 md:text-5xl">
                Solicita una propuesta
              </h2>
              <p className="mt-5 text-lg text-slate-600">
                El cierre de la pagina ahora deja bien visibles los datos utiles y el formulario para empresas, sin ruido innecesario.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  {
                    href: `tel:${displayPhone.replace(/\s/g, "")}`,
                    icon: Phone,
                    label: "Telefono directo",
                    value: displayPhone,
                  },
                  {
                    href: `mailto:${displayEmail}`,
                    icon: Mail,
                    label: "Email corporativo",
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
                      Horario de atencion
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
        description="Capacitacion en ingles para empresas con una presentacion mas clara, academica y profesional: servicios, proceso y contacto mejor organizados."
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
