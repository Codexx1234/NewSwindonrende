import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { 
  GraduationCap, Users, Award, BookOpen, MessageSquare, Building2,
  CheckCircle, ArrowRight, Phone, Mail, MapPin, Globe, Clock, Star, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useScrollAnimation, useCounterAnimation } from '@/hooks/useScrollAnimation';
import { useContent } from '@/hooks/useContent';
import { InlineEditable } from '@/components/InlineEditable';
import { TestimonialsCarousel } from '@/components/TestimonialsCarousel';
import { ContactForm } from '@/components/ContactForm';
import { GallerySection } from '@/components/GallerySection';
import { motion } from 'framer-motion';
import { Helmet } from "@/components/Helmet";

// ──────────────────────────────────────────────
// Hero
// ──────────────────────────────────────────────
function HeroSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.1 });
  const { count: yearsCount, ref: yearsRef } = useCounterAnimation(35, 2000);
  const { count: studentsCount, ref: studentsRef } = useCounterAnimation(1000, 2500);
  const { count: companiesCount, ref: companiesRef } = useCounterAnimation(50, 2000);

  const heroTitle = useContent('hero_title', 'Aprendé inglés en NewSwindon');
  const heroSubtitle = useContent('hero_subtitle', 'Instituto de inglés con más de tres décadas formando estudiantes de todas las edades. Grupos reducidos, profesores especializados y metodología efectiva.');
  const ctaPrimary = useContent('hero_cta_primary', 'Inscribite ahora');
  const ctaSecondary = useContent('hero_cta_secondary', 'Ver cursos');

  return (
    <section id="inicio" className="relative min-h-[90vh] flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f3460] via-[#16213e] to-[#0d2137]" />
      {/* subtle grid pattern */}
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      {/* glow blobs */}
      <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.25, 0.15] }} transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
      <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 10, repeat: Infinity, delay: 2 }}
        className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-400/15 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

      <div className="container relative z-10 py-24">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
          className="max-w-3xl">
          
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-8 border border-white/20">
            <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
            <span className="text-sm font-medium text-white/90">35 años formando estudiantes</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-[1.1] text-white">
            <InlineEditable contentKey="hero_title" defaultValue="Aprendé inglés en NewSwindon" as="span" className="text-white" />
          </h1>
          <p className="text-xl text-blue-100/80 mb-10 max-w-xl leading-relaxed">
            <InlineEditable contentKey="hero_subtitle" defaultValue="Instituto de inglés con más de tres décadas formando estudiantes de todas las edades. Grupos reducidos, profesores especializados y metodología efectiva." as="span" className="text-blue-100/80" />
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-16">
            <Button asChild size="lg"
              className="bg-blue-400 hover:bg-blue-300 text-[#0f3460] font-bold text-base shadow-lg shadow-blue-400/30 px-8">
              <a href="#contacto">
                <InlineEditable contentKey="hero_cta_primary" defaultValue="Inscribite ahora" as="span" />
                <ArrowRight className="w-5 h-5 ml-2" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline"
              className="border-white/30 text-white hover:bg-white/10 bg-transparent text-base px-8">
              <a href="#cursos"><InlineEditable contentKey="hero_cta_secondary" defaultValue="Ver cursos" as="span" /></a>
            </Button>
          </div>

          {/* Stats row */}
          <div ref={ref} className={cn('grid grid-cols-3 gap-6 max-w-lg fade-in-up', isVisible && 'visible')}>
            {[
              { ref: yearsRef, count: yearsCount, suffix: '+', label: 'Años de experiencia' },
              { ref: studentsRef, count: studentsCount, suffix: '+', label: 'Alumnos formados' },
              { ref: companiesRef, count: companiesCount, suffix: '+', label: 'Empresas cliente' },
            ].map((s, i) => (
              <div key={i} className="text-center p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <span ref={s.ref} className="text-3xl font-bold text-white">{s.count}{s.suffix}</span>
                <p className="text-xs text-blue-200/70 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 100" fill="none" className="w-full h-auto">
          <path d="M0 100L480 40C720 10 960 10 1440 40V100H0Z" className="fill-background" />
        </svg>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// About
// ──────────────────────────────────────────────
function AboutSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.2 });
  const features = ['Profesores especializados', 'Grupos reducidos', 'Metodología comunicativa', 'Recursos multimedios', 'Seguimiento personalizado', 'Ambiente cálido y profesional'];

  return (
    <section id="nosotros" className="py-24">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div ref={ref} className={cn('slide-in-left', isVisible && 'visible')}>
            <span className="badge-primary mb-4">Sobre Nosotros</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-6">
              Más de 35 años formando estudiantes de excelencia
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Más de <strong className="text-foreground">35 años</strong> formando estudiantes en Carapachay, Buenos Aires.
              Grupos reducidos, profesores certificados y metodología moderna para un aprendizaje efectivo y personalizado.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {features.map((f, i) => (
                <motion.div key={f} initial={{ opacity: 0, x: -10 }} animate={isVisible ? { opacity: 1, x: 0 } : {}} transition={{ delay: i * 0.07 }}
                  className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{f}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className={cn('slide-in-right', isVisible && 'visible')}>
            <div className="relative">
              <div className="bg-gradient-to-br from-[#0f3460] to-[#16213e] rounded-3xl p-8 text-white shadow-2xl">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: GraduationCap, value: '35+', label: 'Años de experiencia' },
                    { icon: Users, value: '1000+', label: 'Alumnos formados' },
                    { icon: Building2, value: '50+', label: 'Empresas cliente' },
                    { icon: Award, value: '100%', label: 'Compromiso' },
                  ].map(({ icon: Icon, value, label }, i) => (
                    <motion.div key={label} whileHover={{ scale: 1.04 }}
                      className="text-center p-5 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                      <Icon className="w-8 h-8 mx-auto mb-2 text-blue-300" />
                      <p className="text-2xl font-bold">{value}</p>
                      <p className="text-xs text-white/70 mt-1">{label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
              {/* floating badge */}
              <motion.div whileHover={{ y: -2 }}
                className="absolute -bottom-5 -right-5 bg-card rounded-2xl shadow-xl p-4 border hidden md:flex items-center gap-3">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                </div>
                <div>
                  <p className="text-xl font-bold">4.9/5</p>
                  <p className="text-xs text-muted-foreground">Calificación promedio</p>
                </div>
              </motion.div>
              <div className="absolute -top-4 -left-4 w-20 h-20 bg-primary/10 rounded-full blur-xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Courses
// ──────────────────────────────────────────────
const courses = [
  { icon: Users, title: 'Inglés para Niños', description: 'Desde los 3 años, con metodología lúdica y grupos reducidos para un aprendizaje natural y divertido.', features: ['Desde 3 años', 'Metodología lúdica', 'Grupos reducidos'], color: 'from-blue-500/20 to-blue-600/5' },
  { icon: BookOpen, title: 'Inglés General', description: 'Cursos para jóvenes y adultos de todos los niveles, con enfoque comunicativo y práctico.', features: ['Todos los niveles', 'Enfoque comunicativo', 'Horarios flexibles'], color: 'from-teal-500/20 to-teal-600/5' },
  { icon: Award, title: 'Exámenes Cambridge', description: 'Preparación intensiva para First Certificate (FCE) y Proficiency (CPE) con alto índice de aprobación.', features: ['First Certificate', 'Proficiency', 'Alto índice de aprobación'], color: 'from-purple-500/20 to-purple-600/5' },
  { icon: MessageSquare, title: 'Taller de Conversación', description: 'Práctica intensiva para ganar fluidez y confianza al hablar inglés en contextos reales.', features: ['Práctica intensiva', 'Grupos pequeños', 'Temas actuales'], color: 'from-orange-500/20 to-orange-600/5' },
  { icon: GraduationCap, title: 'Ingreso a Profesorado', description: 'Preparación completa para el ingreso a carreras de profesorado y traductorado de inglés.', features: ['Profesorado', 'Traductorado', 'Preparación integral'], color: 'from-green-500/20 to-green-600/5' },
  { icon: Building2, title: 'Inglés Corporativo', description: 'Más de 30 años con una empresa líder. Programas personalizados según las necesidades de cada organización.', features: ['In-company', 'Programas a medida', '30+ años con 1 empresa'], color: 'from-red-500/20 to-red-600/5' },
];

function CoursesSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.1 });

  return (
    <section id="cursos" className="py-24 bg-muted/30">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-14 fade-in-up', isVisible && 'visible')}>
          <span className="badge-primary mb-4">Nuestros Cursos</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4">Programas para todas las edades y necesidades</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Desde niños hasta profesionales, tenemos un programa diseñado para tus objetivos.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, i) => (
            <motion.div key={course.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="bg-card rounded-2xl p-7 border shadow-sm hover:shadow-lg transition-shadow flex flex-col relative overflow-hidden group"
            >
              <div className={cn('absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300', course.color)} />
              <div className="relative z-10 flex flex-col h-full">
                <div className="icon-container mb-5 w-12 h-12">
                  <course.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold mb-2">{course.title}</h3>
                <p className="text-muted-foreground text-sm mb-5 leading-relaxed flex-1">{course.description}</p>
                <div className="flex flex-wrap gap-2">
                  {course.features.map((f) => (
                    <span key={f} className="text-xs px-3 py-1 bg-primary/8 text-primary rounded-full font-medium border border-primary/10">{f}</span>
                  ))}
                </div>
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
  { icon: CheckCircle, title: 'Sin matrícula', description: 'No cobramos matrícula de inscripción. Solo abonás las clases.', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { icon: Award, title: 'Sin derecho de examen', description: 'Los exámenes internos no tienen costo adicional.', bg: 'bg-purple-50 dark:bg-purple-950/30' },
  { icon: Users, title: 'Grupos reducidos', description: 'Máximo 8 alumnos por grupo para atención personalizada.', bg: 'bg-teal-50 dark:bg-teal-950/30' },
  { icon: Globe, title: 'Recursos multimedios', description: 'Revistas, DVDs, videos y CDs para un aprendizaje dinámico.', bg: 'bg-orange-50 dark:bg-orange-950/30' },
  { icon: Clock, title: 'Horarios flexibles', description: 'Múltiples opciones de horarios para adaptarnos a tu rutina.', bg: 'bg-green-50 dark:bg-green-950/30' },
  { icon: GraduationCap, title: 'Profesores certificados', description: 'Docentes especializados con formación continua.', bg: 'bg-red-50 dark:bg-red-950/30' },
];

function BenefitsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="beneficios" className="py-24">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-14 fade-in-up', isVisible && 'visible')}>
          <span className="badge-accent mb-4">Beneficios</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4">¿Por qué elegir NewSwindon?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Nos diferenciamos por la calidad educativa, el compromiso con el alumno y beneficios exclusivos.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((b, i) => (
            <motion.div key={b.title}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className={cn('flex flex-col p-7 rounded-2xl border shadow-sm hover:shadow-md transition-all', b.bg)}
            >
              <div className="icon-container mb-5 w-12 h-12">
                <b.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">{b.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{b.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Empresas CTA
// ──────────────────────────────────────────────
function EmpresasCTA() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="empresas" className="py-24 bg-muted/30">
      <div className="container">
        <div ref={ref} className={cn('fade-in-up relative overflow-hidden rounded-3xl', isVisible && 'visible')}>
          {/* background */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0f3460] via-[#16213e] to-[#0d2137]" />
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, #4fc3f7 0%, transparent 60%)' }} />
          
          <div className="relative z-10 p-10 md:p-16 flex flex-col md:flex-row items-center gap-10">
            <div className="flex-1 text-white">
              <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 mb-6 border border-white/20">
                <Building2 className="w-4 h-4 text-blue-300" />
                <span className="text-sm font-medium text-blue-100">Para empresas</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Capacitación corporativa de excelencia</h2>
              <p className="text-blue-100/80 text-lg leading-relaxed max-w-xl">
                Más de 30 años de relación con empresas líderes. Programas personalizados, 
                modalidad in-company y resultados medibles.
              </p>
            </div>
            <div className="flex flex-col gap-4 md:flex-shrink-0">
              <div className="grid grid-cols-2 gap-3 mb-2">
                {[['50+', 'Empresas'], ['500+', 'Profesionales'], ['30+', 'Años', ], ['100%', 'Satisfacción']].map(([v, l]) => (
                  <div key={l} className="bg-white/10 border border-white/15 rounded-xl px-5 py-3 text-center text-white">
                    <div className="text-2xl font-bold text-blue-300">{v}</div>
                    <div className="text-xs text-white/60">{l}</div>
                  </div>
                ))}
              </div>
              <Button asChild size="lg" className="bg-blue-400 hover:bg-blue-300 text-[#0f3460] font-bold shadow-lg">
                <Link href="/empresas">
                  Ver programa corporativo <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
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

  return (
    <section id="contacto" className="py-24">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <div ref={ref} className={cn('slide-in-left', isVisible && 'visible')}>
            <span className="badge-primary mb-4">Contacto</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4">¿Listo para empezar?</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Completá el formulario y nos pondremos en contacto a la brevedad. 
              También podés contactarnos directamente.
            </p>

            <div className="space-y-3">
              {[
                { href: 'tel:+5491130707350', icon: Phone, label: 'Teléfono / WhatsApp', value: '15 3070-7350' },
                { href: 'mailto:swindoncollege2@gmail.com', icon: Mail, label: 'Email', value: 'swindoncollege2@gmail.com' },
                { href: null, icon: MapPin, label: 'Ubicación', value: 'Carapachay, Buenos Aires, Argentina' },
              ].map(({ href, icon: Icon, label, value }) => {
                const inner = (
                  <div className="flex items-center gap-4 p-5 rounded-2xl bg-muted/50 border border-transparent hover:border-primary/20 hover:bg-muted transition-all group">
                    <div className="icon-container flex-shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{label}</p>
                      <p className="text-muted-foreground text-sm">{value}</p>
                    </div>
                    {href && <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />}
                  </div>
                );
                return href ? <a key={label} href={href}>{inner}</a> : <div key={label}>{inner}</div>;
              })}
            </div>
          </div>

          <div className={cn('slide-in-right', isVisible && 'visible')}>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// Main export
// ──────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <Helmet
        title="Inicio"
        description="Academia de inglés en Carapachay con 35 años de experiencia. Clases para niños, adolescentes y adultos. Preparación para exámenes Cambridge."
      />
      <HeroSection />
      <AboutSection />
      <CoursesSection />
      <BenefitsSection />
      <GallerySection />
      <TestimonialsCarousel />
      <EmpresasCTA />
      <ContactSection />
    </>
  );
}
