import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { 
  Building2, Users, Target, Clock, Award,
  CheckCircle, ArrowRight, Briefcase, TrendingUp,
  Globe, Handshake, Phone, Mail, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useScrollAnimation, useCounterAnimation } from '@/hooks/useScrollAnimation';
import { ContactForm } from '@/components/ContactForm';
import { motion } from 'framer-motion';
import { Helmet } from "@/components/Helmet";

// ──────────────────────────────────────────────
// Hero
// ──────────────────────────────────────────────
function EmpresasHero() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="relative min-h-[72vh] flex items-center overflow-hidden">
      {/* gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f3460] via-[#16213e] to-[#0f3460]" />
      <div className="absolute inset-0 opacity-10"
        style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #4fc3f7 0%, transparent 60%), radial-gradient(circle at 80% 20%, #81d4fa 0%, transparent 50%)' }} />

      {/* floating shapes */}
      <div className="absolute top-20 right-10 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-10 left-10 w-48 h-48 bg-blue-400/10 rounded-full blur-2xl" />

      <div className="container relative z-10">
        <div ref={ref} className={cn('max-w-3xl fade-in-up', isVisible && 'visible')}>
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6 border border-white/20">
            <Building2 className="w-4 h-4 text-blue-300" />
            <span className="text-sm font-medium text-blue-100">Soluciones Corporativas</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-white">
            Inglés para<br />
            <span className="text-blue-300">empresas</span> que<br />
            crecen
          </h1>

          <p className="text-xl text-blue-100/80 mb-10 max-w-2xl">
            Más de 30 años transformando equipos con inglés profesional. 
            Programas 100% personalizados para tu organización.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg"
              className="bg-blue-400 hover:bg-blue-300 text-[#0f3460] font-bold text-base shadow-lg shadow-blue-400/30 hover:shadow-blue-300/40 transition-all">
              <a href="#contacto-empresas" className="cta-animate">
                Solicitar propuesta
                <span className="cta-arrow">
                  <ArrowRight className="w-4 h-4 ml-2" />
                </span>
              </a>
            </Button>
            <Button asChild size="lg" variant="outline"
              className="border-white/30 text-white hover:bg-white/10 bg-transparent text-base">
              <a href="tel:+5491130707350">
                <Phone className="w-4 h-4 mr-2" />
                Llamar ahora
              </a>
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" className="w-full h-auto">
          <path d="M0 80L360 40C720 0 1080 0 1440 40V80H0Z" className="fill-background" />
        </svg>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Stats
// ──────────────────────────────────────────────
function StatCard({ value, suffix, label, icon: Icon }: { value: number; suffix: string; label: string; icon: React.ElementType }) {
  const { count, ref } = useCounterAnimation(value, 2000);
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-card rounded-2xl p-6 border shadow-sm text-center flex flex-col items-center gap-3"
    >
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <span ref={ref} className="text-4xl font-bold text-primary">
        {count}{suffix}
      </span>
      <p className="text-muted-foreground text-sm font-medium">{label}</p>
    </motion.div>
  );
}

function StatsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="py-16">
      <div className="container">
        <div ref={ref} className={cn('grid grid-cols-2 md:grid-cols-4 gap-6 fade-in-up', isVisible && 'visible')}>
          <StatCard value={30} suffix="+" label="Años con empresas" icon={Award} />
          <StatCard value={50} suffix="+" label="Empresas capacitadas" icon={Building2} />
          <StatCard value={500} suffix="+" label="Profesionales formados" icon={Users} />
          <StatCard value={100} suffix="%" label="Satisfacción" icon={TrendingUp} />
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Services
// ──────────────────────────────────────────────
const services = [
  { icon: Briefcase, title: 'Inglés de Negocios', description: 'Comunicación efectiva en reuniones, presentaciones, negociaciones y correspondencia comercial.', color: 'from-blue-500/20 to-blue-600/10' },
  { icon: Globe, title: 'Inglés Técnico', description: 'Vocabulario especializado según el rubro: IT, finanzas, legal, medicina y más.', color: 'from-teal-500/20 to-teal-600/10' },
  { icon: Users, title: 'Clases Grupales', description: 'Grupos reducidos con niveles similares para un aprendizaje dinámico y efectivo.', color: 'from-purple-500/20 to-purple-600/10' },
  { icon: Target, title: 'Clases Individuales', description: 'Atención personalizada para ejecutivos y personal clave con objetivos específicos.', color: 'from-orange-500/20 to-orange-600/10' },
  { icon: TrendingUp, title: 'Seguimiento de Progreso', description: 'Diagnóstico inicial y evaluaciones periódicas para medir el avance real de cada participante.', color: 'from-green-500/20 to-green-600/10' },
  { icon: Award, title: 'Certificación Cambridge', description: 'Preparación para exámenes internacionales Cambridge y certificados de nivel reconocidos globalmente.', color: 'from-red-500/20 to-red-600/10' },
];

function ServicesSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-12 fade-in-up', isVisible && 'visible')}>
          <span className="badge-primary mb-4">Servicios</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4">Soluciones a medida</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Programas diseñados específicamente para los objetivos de tu organización.
          </p>
        </div>
        <div className={cn('grid md:grid-cols-2 lg:grid-cols-3 gap-6', isVisible && 'visible')}>
          {services.map((service, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-card rounded-2xl p-6 border shadow-sm overflow-hidden relative group"
            >
              <div className={cn('absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300', service.color)} />
              <div className="relative z-10">
                <div className="icon-container mb-4 w-12 h-12">
                  <service.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{service.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{service.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Benefits
// ──────────────────────────────────────────────
const benefits = [
  'Programas 100% personalizados según objetivos',
  'Modalidad in-company o en nuestras instalaciones',
  'Horarios flexibles adaptados a la empresa',
  'Profesores especializados en inglés de negocios',
  'Material didáctico incluido sin costo adicional',
  'Informes de progreso periódicos para RRHH',
  'Evaluaciones de nivel sin cargo',
  'Más de 30 años de experiencia comprobada',
];

function BenefitsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="py-20">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div ref={ref} className={cn('slide-in-left', isVisible && 'visible')}>
            <span className="badge-accent mb-4">Por qué elegirnos</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-6">Más de 30 años de confianza</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Una empresa confió en nosotros hace más de 30 años y seguimos siendo su proveedor de 
              capacitación en inglés. Esa continuidad demuestra la calidad y confianza que generamos.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {benefits.map((b, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={isVisible ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-3"
                >
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{b}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className={cn('slide-in-right', isVisible && 'visible')}>
            <div className="relative">
              <div className="bg-gradient-to-br from-primary/15 to-accent/10 rounded-3xl p-8">
                <div className="bg-card rounded-2xl p-8 shadow-xl border">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                    <Handshake className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">Compromiso real</h3>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    No somos un proveedor más. Somos el socio de capacitación que crece con tu empresa, 
                    adaptándonos a cada cambio y objetivo.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {[['30+', 'Años'], ['50+', 'Empresas'], ['500+', 'Alumnos'], ['100%', 'Dedicación']].map(([v, l]) => (
                      <div key={l} className="bg-muted/50 rounded-xl p-3 text-center">
                        <div className="text-2xl font-bold text-primary">{v}</div>
                        <div className="text-xs text-muted-foreground">{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-accent/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Process
// ──────────────────────────────────────────────
const steps = [
  { number: '01', title: 'Diagnóstico', description: 'Evaluamos el nivel actual y necesidades de tu equipo.', icon: Target },
  { number: '02', title: 'Propuesta', description: 'Diseñamos un programa con objetivos claros y medibles.', icon: Briefcase },
  { number: '03', title: 'Capacitación', description: 'Clases con profesores especializados y material a medida.', icon: Users },
  { number: '04', title: 'Seguimiento', description: 'Evaluamos el progreso y ajustamos según los resultados.', icon: TrendingUp },
];

function ProcessSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-12 fade-in-up', isVisible && 'visible')}>
          <span className="badge-primary mb-4">Proceso</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4">¿Cómo trabajamos?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">Un proceso simple y efectivo para tu empresa.</p>
        </div>
        <div className={cn('grid md:grid-cols-2 lg:grid-cols-4 gap-6', isVisible && 'visible')}>
          {steps.map((step, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative"
            >
              <div className="bg-card rounded-2xl p-6 border shadow-sm h-full group hover:border-primary/40 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl font-black text-primary/20 group-hover:text-primary/40 transition-colors">{step.number}</span>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.description}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:flex absolute top-1/2 -right-3 z-10 -translate-y-1/2 w-6 h-6 items-center justify-center bg-primary/10 rounded-full">
                  <ChevronRight className="w-4 h-4 text-primary" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Contact
// ──────────────────────────────────────────────
function ContactSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  const { data: phone } = trpc.settings.get.useQuery({ key: 'site_phone' });
  const { data: emailSetting } = trpc.settings.get.useQuery({ key: 'site_email' });
  const { data: hours } = trpc.settings.get.useQuery({ key: 'site_hours' });

  const displayPhone = phone || '15 3070-7350';
  const displayEmail = emailSetting || 'swindoncollege2@gmail.com';
  const displayHours = hours || 'Lunes a Viernes: 9:00 - 20:00';

  return (
    <section id="contacto-empresas" className="py-20">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12">
          <div ref={ref} className={cn('slide-in-left', isVisible && 'visible')}>
            <span className="badge-primary mb-4">Contacto</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4">Solicitá una propuesta</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Completá el formulario y nos pondremos en contacto para diseñar 
              un programa a medida para tu empresa.
            </p>

            <div className="space-y-4">
              {[
                { href: `tel:${displayPhone.replace(/\s/g, '')}`, icon: Phone, label: 'Teléfono directo', value: displayPhone },
                { href: `mailto:${displayEmail}`, icon: Mail, label: 'Email corporativo', value: displayEmail },
              ].map(({ href, icon: Icon, label, value }) => (
                <motion.a key={label} href={href} whileHover={{ x: 4 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-card border hover:border-primary/40 transition-colors group">
                  <div className="icon-container">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">{label}</p>
                    <p className="text-muted-foreground text-sm">{value}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.a>
              ))}

              <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/50 border">
                <div className="icon-container">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium">Horario de atención</p>
                  <p className="text-muted-foreground text-sm">{displayHours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className={cn('slide-in-right', isVisible && 'visible')}>
            <ContactForm contactType="empresa" />
          </div>
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Main export
// ──────────────────────────────────────────────
export default function Empresas() {
  return (
    <>
      <Helmet
        title="Empresas"
        description="Capacitación en inglés para empresas con más de 30 años de experiencia. Programas personalizados de Business English e inglés técnico."
      />
      <EmpresasHero />
      <StatsSection />
      <ServicesSection />
      <BenefitsSection />
      <ProcessSection />
      <ContactSection />
    </>
  );
}
