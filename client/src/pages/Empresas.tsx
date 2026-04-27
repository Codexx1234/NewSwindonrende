import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { 
  Building2, Users, Target, Clock, Award,
  CheckCircle, ArrowRight, Briefcase, TrendingUp,
  Globe, Handshake, Phone, Mail, ChevronRight, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useScrollAnimation, useCounterAnimation } from '@/hooks/useScrollAnimation';
import { ContactForm } from '@/components/ContactForm';
import { motion } from 'framer-motion';
import { Helmet } from "@/components/Helmet";

// ──────────────────────────────────────────────
// HERO
// ──────────────────────────────────────────────
function EmpresasHero() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="relative min-h-[80vh] flex items-center overflow-hidden hero-educational">
      <div className="absolute inset-0 dots-pattern opacity-30" />
      
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }} 
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute top-20 right-10 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl"
      />
      <motion.div 
        animate={{ scale: [1, 1.15, 1], opacity: [0.08, 0.15, 0.08] }} 
        transition={{ duration: 12, repeat: Infinity }}
        className="absolute bottom-10 left-10 w-72 h-72 bg-teal-400/10 rounded-full blur-2xl"
      />

      <div className="container relative z-10">
        <div ref={ref} className={cn('max-w-3xl fade-in-up', isVisible && 'visible')}>
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-2 mb-6 border border-white/20">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="text-sm font-semibold text-white/90">Soluciones Corporativas</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-white">
            Inglés profesional para<br />
            <span className="text-amber-400">empresas</span> que<br />
            transforman
          </h1>

          <p className="text-xl text-teal-50/80 mb-10 max-w-2xl leading-relaxed">
            Más de 30 años transformando equipos con inglés de negocios. 
            Programas 100% personalizados con resultados medibles.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg"
              className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold text-base shadow-lg shadow-amber-500/30 px-8 rounded-xl btn-shine">
              <a href="#contacto-empresas" className="cta-animate">
                Solicitar propuesta
                <ArrowRight className="w-5 h-5 ml-2 cta-arrow" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline"
              className="border-white/30 text-white hover:bg-white/15 bg-white/5 text-base px-8 rounded-xl backdrop-blur-sm">
              <a href="tel:+5491130707350">
                <Phone className="w-4 h-4 mr-2" />
                Llamar ahora
              </a>
            </Button>
          </div>
        </div>
      </div>

      <div className="hero-waves">
        <svg viewBox="0 0 1440 80" fill="none" preserveAspectRatio="none">
          <path d="M0 80L360 30C720 0 960 0 1440 30V80H0Z" fill="#fafaf9" />
        </svg>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// STATS
// ──────────────────────────────────────────────
function StatCard({ value, suffix, label, icon: Icon }: { value: number; suffix: string; label: string; icon: React.ElementType }) {
  const { count, ref } = useCounterAnimation(value, 2000);
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="stat-card flex flex-col items-center gap-3"
    >
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center shadow-lg shadow-teal-500/20">
        <Icon className="w-7 h-7 text-white" />
      </div>
      <span ref={ref} className="text-4xl font-bold text-stone-800">
        {count}{suffix}
      </span>
      <p className="text-stone-500 text-sm font-medium">{label}</p>
    </motion.div>
  );
}

function StatsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="py-16 bg-stone-50">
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
// SERVICES
// ──────────────────────────────────────────────
const services = [
  { icon: Briefcase, title: 'Inglés de Negocios', description: 'Comunicación efectiva en reuniones, presentaciones, negociaciones y correspondencia comercial.', color: 'bg-sky-500', lightColor: 'bg-sky-50 text-sky-700', borderColor: 'border-sky-200' },
  { icon: Globe, title: 'Inglés Técnico', description: 'Vocabulario especializado según el rubro: IT, finanzas, legal, medicina y más.', color: 'bg-violet-500', lightColor: 'bg-violet-50 text-violet-700', borderColor: 'border-violet-200' },
  { icon: Users, title: 'Clases Grupales', description: 'Grupos reducidos con niveles similares para un aprendizaje dinámico y efectivo.', color: 'bg-teal-500', lightColor: 'bg-teal-50 text-teal-700', borderColor: 'border-teal-200' },
  { icon: Target, title: 'Clases Individuales', description: 'Atención personalizada para ejecutivos y personal clave con objetivos específicos.', color: 'bg-amber-500', lightColor: 'bg-amber-50 text-amber-700', borderColor: 'border-amber-200' },
  { icon: TrendingUp, title: 'Seguimiento de Progreso', description: 'Diagnóstico inicial y evaluaciones periódicas para medir el avance real de cada participante.', color: 'bg-emerald-500', lightColor: 'bg-emerald-50 text-emerald-700', borderColor: 'border-emerald-200' },
  { icon: Award, title: 'Certificación Cambridge', description: 'Preparación para exámenes internacionales Cambridge y certificados de nivel reconocidos globalmente.', color: 'bg-rose-500', lightColor: 'bg-rose-50 text-rose-700', borderColor: 'border-rose-200' },
];

function ServicesSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="py-24 bg-white">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-14 fade-in-up', isVisible && 'visible')}>
          <span className="badge-accent mb-4">Servicios</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4 text-stone-800">
            Soluciones <span className="text-teal-600">a medida</span>
          </h2>
          <p className="text-stone-500 max-w-2xl mx-auto text-lg">
            Programas diseñados específicamente para los objetivos de tu organización.
          </p>
        </div>
        <div className={cn('grid md:grid-cols-2 lg:grid-cols-3 gap-6', isVisible && 'visible')}>
          {services.map((service, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              className="course-card group"
            >
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-lg transition-transform group-hover:scale-110", service.color)}>
                <service.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-stone-800">{service.title}</h3>
              <p className="text-stone-500 text-sm leading-relaxed">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// BENEFITS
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
    <section className="py-24 bg-stone-50">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div ref={ref} className={cn('slide-in-left', isVisible && 'visible')}>
            <span className="badge-primary mb-4">Por qué elegirnos</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-6 text-stone-800">
              Más de 30 años de <span className="text-teal-600">confianza empresarial</span>
            </h2>
            <p className="text-stone-500 mb-8 leading-relaxed text-lg">
              Una empresa confió en nosotros hace más de 30 años y seguimos siendo su socio de 
              capacitación en inglés. Esa continuidad demuestra la calidad y confianza que generamos.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {benefits.map((b, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={isVisible ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white border border-stone-100"
                >
                  <div className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle className="w-3.5 h-3.5 text-teal-700" />
                  </div>
                  <span className="text-sm text-stone-700 font-medium">{b}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className={cn('slide-in-right', isVisible && 'visible')}>
            <div className="relative">
              <div className="bg-gradient-to-br from-teal-600 to-teal-800 rounded-3xl p-8 text-white shadow-2xl">
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mb-6">
                  <Handshake className="w-8 h-8 text-amber-300" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Compromiso real</h3>
                <p className="text-teal-100 mb-6 leading-relaxed">
                  No somos un proveedor más. Somos el socio de capacitación que crece con tu empresa, 
                  adaptándonos a cada cambio y objetivo.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['30+', 'Años'],
                    ['50+', 'Empresas'],
                    ['500+', 'Alumnos'],
                    ['100%', 'Dedicación']
                  ].map(([v, l]) => (
                    <div key={l} className="bg-white/10 rounded-xl p-3 text-center border border-white/10">
                      <div className="text-2xl font-bold text-amber-300">{v}</div>
                      <div className="text-xs text-teal-100">{l}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-amber-400/20 rounded-full blur-2xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-teal-400/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// PROCESS
// ──────────────────────────────────────────────
const steps = [
  { number: '01', title: 'Diagnóstico', description: 'Evaluamos el nivel actual y necesidades de tu equipo.', icon: Target, color: 'bg-sky-500' },
  { number: '02', title: 'Propuesta', description: 'Diseñamos un programa con objetivos claros y medibles.', icon: Briefcase, color: 'bg-teal-500' },
  { number: '03', title: 'Capacitación', description: 'Clases con profesores especializados y material a medida.', icon: Users, color: 'bg-amber-500' },
  { number: '04', title: 'Seguimiento', description: 'Evaluamos el progreso y ajustamos según los resultados.', icon: TrendingUp, color: 'bg-emerald-500' },
];

function ProcessSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  return (
    <section className="py-24 bg-white">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-14 fade-in-up', isVisible && 'visible')}>
          <span className="badge-primary mb-4">Proceso</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4 text-stone-800">
            ¿Cómo <span className="text-teal-600">trabajamos?</span>
          </h2>
          <p className="text-stone-500 max-w-2xl mx-auto text-lg">Un proceso simple, efectivo y orientado a resultados.</p>
        </div>
        <div className={cn('grid md:grid-cols-2 lg:grid-cols-4 gap-6', isVisible && 'visible')}>
          {steps.map((step, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative"
            >
              <div className="bg-stone-50 rounded-2xl p-6 border border-stone-100 h-full hover:border-teal-200 hover:shadow-lg transition-all group">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl font-black text-stone-200 group-hover:text-teal-200 transition-colors">{step.number}</span>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", step.color)}>
                    <step.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <h3 className="text-lg font-bold mb-2 text-stone-800">{step.title}</h3>
                <p className="text-stone-500 text-sm">{step.description}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:flex absolute top-1/2 -right-3 z-10 -translate-y-1/2 w-6 h-6 items-center justify-center bg-teal-100 rounded-full">
                  <ChevronRight className="w-4 h-4 text-teal-600" />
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
// CONTACT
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
    <section id="contacto-empresas" className="py-24 bg-stone-50">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12">
          <div ref={ref} className={cn('slide-in-left', isVisible && 'visible')}>
            <span className="badge-accent mb-4">Contacto</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4 text-stone-800">
              Solicitá una <span className="text-teal-600">propuesta</span>
            </h2>
            <p className="text-stone-500 mb-8 leading-relaxed text-lg">
              Completá el formulario y nos pondremos en contacto para diseñar 
              un programa a medida para tu empresa.
            </p>

            <div className="space-y-4">
              {[
                { href: `tel:${displayPhone.replace(/\s/g, '')}`, icon: Phone, label: 'Teléfono directo', value: displayPhone, color: 'bg-teal-100 text-teal-700' },
                { href: `mailto:${displayEmail}`, icon: Mail, label: 'Email corporativo', value: displayEmail, color: 'bg-amber-100 text-amber-700' },
              ].map(({ href, icon: Icon, label, value, color }) => (
                <motion.a key={label} href={href} whileHover={{ x: 4 }}
                  className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-stone-100 hover:border-teal-200 hover:shadow-md transition-all group">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110", color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-stone-700">{label}</p>
                    <p className="text-stone-500 text-sm">{value}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-stone-400 ml-auto opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
                </motion.a>
              ))}

              <div className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-stone-100">
                <div className="w-12 h-12 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-stone-600" />
                </div>
                <div>
                  <p className="font-semibold text-stone-700">Horario de atención</p>
                  <p className="text-stone-500 text-sm">{displayHours}</p>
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
// MAIN EXPORT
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

