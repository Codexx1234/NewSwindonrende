import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { 
  GraduationCap, Users, Award, BookOpen, MessageSquare, Building2,
  CheckCircle, ArrowRight, Phone, Mail, MapPin, Clock, Star, ChevronRight,
  Sparkles, Target, Lightbulb, Heart, Globe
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
// NEW COLOR PALETTE & DESIGN SYSTEM
// Primary: Navy Blue (#1e3a5f) - Trust, Professionalism
// Accent: Mustard Yellow/Gold (#d4a574) - Action, Energy
// Backgrounds: White, Off-white (#f8f9fa), Light blue (#f0f4f8)
// ──────────────────────────────────────────────

// ──────────────────────────────────────────────
// HERO SECTION - Redesigned with Navy Blue
// ──────────────────────────────────────────────
function HeroSection() {
  const heroTitle = useContent('hero_title', 'Tu futuro comienza aquí');
  const heroSubtitle = useContent('hero_subtitle', 'Más de 35 años formando estudiantes de todas las edades en Carapachay. Grupos reducidos, profesores especializados y resultados que perduran.');
  const ctaPrimary = useContent('hero_cta_primary', 'Explorar Programas');
  const ctaSecondary = useContent('hero_cta_secondary', 'Contactar Asesor');

  return (
    <section id="inicio" className="relative min-h-[90vh] flex items-center overflow-hidden" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0f3460 100%)' }}>
      {/* Subtle geometric pattern overlay */}
      <div className="absolute inset-0 opacity-5" style={{ 
        backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
        backgroundSize: '40px 40px'
      }} />
      
      {/* Animated floating elements */}
      <motion.div 
        animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }} 
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 right-[15%] w-64 h-64 bg-amber-400/10 rounded-full blur-3xl"
      />
      <motion.div 
        animate={{ y: [0, 15, 0], scale: [1, 1.1, 1] }} 
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-32 left-[10%] w-48 h-48 bg-blue-400/10 rounded-full blur-2xl"
      />

      <div className="container relative z-10 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-5 py-2 mb-6 border border-white/20">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-white/90">35 años de excelencia educativa</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-[1.1] text-white" style={{ fontFamily: 'var(--font-serif)' }}>
              <InlineEditable contentKey="hero_title" defaultValue="Tu futuro comienza aquí" as="span" className="text-white" />
            </h1>
            
            <p className="text-lg md:text-xl text-blue-100/90 mb-10 max-w-lg leading-relaxed">
              <InlineEditable contentKey="hero_subtitle" defaultValue="Más de 35 años formando estudiantes de todas las edades en Carapachay. Grupos reducidos, profesores especializados y resultados que perduran." as="span" className="text-blue-100/90" />
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg"
                className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-base shadow-lg shadow-amber-500/30 px-8 rounded-lg btn-shine">
                <a href="#cursos" className="cta-animate">
                  <InlineEditable contentKey="hero_cta_primary" defaultValue="Explorar Programas" as="span" />
                  <ArrowRight className="w-5 h-5 ml-2 cta-arrow" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline"
                className="border-white/30 text-white hover:bg-white/10 bg-white/5 text-base px-8 rounded-lg backdrop-blur-sm">
                <a href="#contacto"><InlineEditable contentKey="hero_cta_secondary" defaultValue="Contactar Asesor" as="span" /></a>
              </Button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 40 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.9, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-2xl">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: GraduationCap, value: '35+', label: 'Años de trayectoria', color: 'bg-amber-400/20 text-amber-300' },
                    { icon: Users, value: '1000+', label: 'Alumnos formados', color: 'bg-blue-400/20 text-blue-300' },
                    { icon: Award, value: '50+', label: 'Empresas confían', color: 'bg-rose-400/20 text-rose-300' },
                    { icon: Star, value: '4.9', label: 'Calificación', color: 'bg-yellow-400/20 text-yellow-300' },
                  ].map(({ icon: Icon, value, label, color }) => (
                    <div key={label} className="text-center p-5 bg-white/5 rounded-xl border border-white/10">
                      <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3", color)}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <p className="text-2xl font-bold text-white">{value}</p>
                      <p className="text-xs text-white/60 mt-1">{label}</p>
                    </div>
                  ))}
                </div>
                <motion.div 
                  animate={{ y: [0, -8, 0] }} 
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 border border-slate-100 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Heart className="w-5 h-5 text-blue-600 fill-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Sin matrícula</p>
                    <p className="text-xs text-slate-500">Ni derecho de examen</p>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Wave transition to next section */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none">
            <path d="M0 120L360 60C720 20 960 20 1440 60V120H0Z" fill="#f8f9fa" />
          </svg>
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// TRUST INDICATORS / STATS BAR
// ──────────────────────────────────────────────
function StatsBar() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  const { count: yearsCount, ref: yearsRef } = useCounterAnimation(35, 2000);
  const { count: studentsCount, ref: studentsRef } = useCounterAnimation(1000, 2500);
  const { count: companiesCount, ref: companiesRef } = useCounterAnimation(50, 2000);

  const stats = [
    { ref: yearsRef, count: yearsCount, suffix: '+', label: 'Años de experiencia', icon: Clock },
    { ref: studentsRef, count: studentsCount, suffix: '+', label: 'Estudiantes formados', icon: Users },
    { ref: companiesRef, count: companiesCount, suffix: '+', label: 'Empresas asociadas', icon: Building2 },
  ];

  return (
    <section className="py-12 bg-[#f8f9fa]">
      <div className="container">
        <div ref={ref} className={cn('grid md:grid-cols-3 gap-8 fade-in-up', isVisible && 'visible')}>
          {stats.map((s, i) => (
            <div key={i} className="flex items-center gap-5 p-6 bg-white rounded-xl shadow-sm border border-slate-100">
              <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-[#1e3a5f] to-[#0f3460] flex items-center justify-center shadow-lg shadow-blue-900/20">
                <s.icon className="w-7 h-7 text-white" />
              </div>
              <div>
                <span ref={s.ref} className="text-3xl font-bold text-slate-800">{s.count}{s.suffix}</span>
                <p className="text-sm text-slate-500 font-medium mt-1">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// COURSES SECTION - Grid Layout
// ──────────────────────────────────────────────
const courses = [
  { 
    icon: Users, 
    title: 'Inglés para Niños', 
    description: 'Desde los 3 años, con metodología lúdica y grupos reducidos para un aprendizaje natural y divertido.',
    features: ['Desde 3 años', 'Metodología lúdica', 'Grupos reducidos'],
    color: 'bg-sky-500',
    lightColor: 'bg-sky-50 text-sky-700',
    borderColor: 'border-sky-200'
  },
  { 
    icon: BookOpen, 
    title: 'Inglés General', 
    description: 'Cursos para jóvenes y adultos de todos los niveles, con enfoque comunicativo y práctico.',
    features: ['Todos los niveles', 'Enfoque comunicativo', 'Horarios flexibles'],
    color: 'bg-[#1e3a5f]',
    lightColor: 'bg-blue-50 text-blue-700',
    borderColor: 'border-blue-200'
  },
  { 
    icon: Award, 
    title: 'Exámenes Cambridge', 
    description: 'Preparación intensiva para First Certificate (FCE) y Proficiency (CPE) con alto índice de aprobación.',
    features: ['First Certificate', 'Proficiency', '95% aprobación'],
    color: 'bg-amber-500',
    lightColor: 'bg-amber-50 text-amber-700',
    borderColor: 'border-amber-200'
  },
  { 
    icon: MessageSquare, 
    title: 'Taller de Conversación', 
    description: 'Práctica intensiva para ganar fluidez y confianza al hablar inglés en contextos reales.',
    features: ['Práctica intensiva', 'Grupos pequeños', 'Temas actuales'],
    color: 'bg-rose-500',
    lightColor: 'bg-rose-50 text-rose-700',
    borderColor: 'border-rose-200'
  },
  { 
    icon: GraduationCap, 
    title: 'Ingreso a Profesorado', 
    description: 'Preparación completa para el ingreso a carreras de profesorado y traductorado de inglés.',
    features: ['Profesorado', 'Traductorado', 'Preparación integral'],
    color: 'bg-violet-500',
    lightColor: 'bg-violet-50 text-violet-700',
    borderColor: 'border-violet-200'
  },
  { 
    icon: Building2, 
    title: 'Inglés Corporativo', 
    description: 'Programas personalizados para empresas. Más de 30 años de experiencia in-company.',
    features: ['In-company', 'A medida', '30+ años'],
    color: 'bg-emerald-500',
    lightColor: 'bg-emerald-50 text-emerald-700',
    borderColor: 'border-emerald-200'
  },
];

function CoursesSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.1 });

  return (
    <section id="cursos" className="py-24 bg-white">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-16 fade-in-up', isVisible && 'visible')}>
          <span className="inline-block px-4 py-2 rounded-full bg-blue-50 text-[#1e3a5f] font-semibold text-sm mb-4 border border-blue-100">
            Nuestros Programas
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4 text-slate-800" style={{ fontFamily: 'var(--font-serif)' }}>
            Cursos para <span style={{ color: '#1e3a5f' }}>todas las edades</span>
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-lg">
            Desde los primeros pasos hasta la excelencia profesional, tenemos un programa diseñado para vos.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, i) => (
            <motion.div 
              key={course.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              className="bg-white rounded-xl shadow-md border border-slate-100 p-6 hover:shadow-xl transition-all group"
            >
              <div className={cn("w-14 h-14 rounded-lg flex items-center justify-center mb-5 shadow-md transition-transform group-hover:scale-110", course.color)}>
                <course.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-800">{course.title}</h3>
              <p className="text-slate-500 text-sm mb-5 leading-relaxed">{course.description}</p>
              <div className="flex flex-wrap gap-2">
                {course.features.map((f) => (
                  <span key={f} className={cn("text-xs px-3 py-1 rounded-full font-semibold border", course.lightColor, course.borderColor)}>
                    {f}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// ABOUT SECTION
// ──────────────────────────────────────────────
function AboutSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.2 });
  const features = [
    { text: 'Profesores especializados', icon: GraduationCap },
    { text: 'Grupos reducidos (máx. 8)', icon: Users },
    { text: 'Metodología comunicativa', icon: MessageSquare },
    { text: 'Recursos multimedios', icon: Lightbulb },
    { text: 'Seguimiento personalizado', icon: Target },
    { text: 'Ambiente cálido y profesional', icon: Heart },
  ];

  return (
    <section id="nosotros" className="py-24 bg-[#f0f4f8]">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div ref={ref} className={cn('slide-in-left', isVisible && 'visible')}>
            <span className="inline-block px-4 py-2 rounded-full bg-blue-100 text-[#1e3a5f] font-semibold text-sm mb-4">
              Sobre Nosotros
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-6 text-slate-800" style={{ fontFamily: 'var(--font-serif)' }}>
              Una institución con historia, <span style={{ color: '#1e3a5f' }}>mirada al futuro</span>
            </h2>
            <p className="text-lg text-slate-600 mb-6 leading-relaxed">
              Desde 1990, NewSwindon se dedica a transformar vidas a través del idioma inglés. 
              Nuestro compromiso va más allá de las aulas: construimos confianza, abrimos puertas 
              y acompañamos a cada estudiante en su camino.
            </p>
            <p className="text-slate-600 mb-8 leading-relaxed">
              Ubicados en Carapachay, Buenos Aires, somos referentes en la zona norte por nuestra 
              metodología efectiva, docentes apasionados y resultados comprobados.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {features.map((f, i) => (
                <motion.div 
                  key={f.text} 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={isVisible ? { opacity: 1, x: 0 } : {}} 
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-white border border-slate-100 shadow-sm"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <f.icon className="w-4 h-4 text-[#1e3a5f]" />
                  </div>
                  <span className="text-sm font-semibold text-slate-700">{f.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
          <div className={cn('slide-in-right', isVisible && 'visible')}>
            <div className="relative">
              <div className="bg-gradient-to-br from-[#1e3a5f] to-[#0f3460] rounded-2xl p-8 text-white shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                    <Award className="w-6 h-6 text-amber-300" />
                  </div>
                  <div>
                    <p className="text-lg font-bold">Excelencia garantizada</p>
                    <p className="text-sm text-blue-200">Más de tres décadas de trayectoria</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {[
                    { label: 'Tasa de aprobación Cambridge', value: '95%' },
                    { label: 'Satisfacción de alumnos', value: '98%' },
                    { label: 'Retención anual', value: '92%' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-4 bg-white/10 rounded-lg">
                      <span className="text-sm text-blue-100">{item.label}</span>
                      <span className="text-xl font-bold text-amber-300">{item.value}</span>
                    </div>
                  ))}
                </div>
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-amber-400/20 rounded-full blur-2xl" />
                <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// BENEFITS SECTION
// ──────────────────────────────────────────────
const benefits = [
  { icon: CheckCircle, title: 'Sin matrícula', description: 'No cobramos matrícula de inscripción. Solo abonás las clases que tomás.', color: 'bg-[#1e3a5f]' },
  { icon: Award, title: 'Sin derecho de examen', description: 'Los exámenes internos y de nivelación no tienen costo adicional.', color: 'bg-amber-500' },
  { icon: Users, title: 'Grupos reducidos', description: 'Máximo 8 alumnos por grupo para garantizar atención personalizada.', color: 'bg-sky-500' },
  { icon: Globe, title: 'Recursos multimedios', description: 'Revistas, videos, CDs y material digital para un aprendizaje dinámico.', color: 'bg-violet-500' },
  { icon: Clock, title: 'Horarios flexibles', description: 'Turnos mañana, tarde y noche para adaptarnos a tu rutina.', color: 'bg-rose-500' },
  { icon: GraduationCap, title: 'Docentes certificados', description: 'Profesores especializados con formación continua y pasión por enseñar.', color: 'bg-emerald-500' },
];

function BenefitsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="beneficios" className="py-24 bg-white">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-16 fade-in-up', isVisible && 'visible')}>
          <span className="inline-block px-4 py-2 rounded-full bg-amber-50 text-amber-700 font-semibold text-sm mb-4 border border-amber-100">
            ¿Por qué elegirnos?
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4 text-slate-800" style={{ fontFamily: 'var(--font-serif)' }}>
            Beneficios que <span style={{ color: '#d4a574' }}>marcan la diferencia</span>
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-lg">
            Nos diferenciamos por la calidad educativa, el compromiso con cada alumno y beneficios exclusivos.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((b, i) => (
            <motion.div 
              key={b.title}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="p-6 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 hover:shadow-lg transition-all"
            >
              <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mb-4 shadow-md", b.color)}>
                <b.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-slate-800">{b.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{b.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// TESTIMONIALS SECTION - Navy Blue Background
// ──────────────────────────────────────────────
function TestimonialsSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="py-24 relative" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0f3460 100%)' }}>
      <div className="container relative z-10">
        <div ref={ref} className={cn('text-center mb-16 fade-in-up', isVisible && 'visible')}>
          <span className="inline-block px-4 py-2 rounded-full bg-white/10 text-amber-300 font-semibold text-sm mb-4 border border-white/20">
            Testimonios
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4 text-white" style={{ fontFamily: 'var(--font-serif)' }}>
            Lo que dicen <span className="text-amber-400">nuestros alumnos</span>
          </h2>
          <p className="text-blue-100/80 max-w-2xl mx-auto text-lg">
            Historias reales de estudiantes que transformaron su futuro con nosotros.
          </p>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <TestimonialsCarousel />
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// EMPRESAS CTA
// ──────────────────────────────────────────────
function EmpresasCTA() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="empresas" className="py-24 bg-[#f0f4f8]">
      <div className="container">
        <div ref={ref} className={cn('fade-in-up', isVisible && 'visible')}>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 shadow-2xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
            
            <div className="relative z-10 p-10 md:p-16 flex flex-col lg:flex-row items-center gap-10">
              <div className="flex-1 text-white">
                <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 mb-6 border border-white/20">
                  <Building2 className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-semibold text-amber-100">Soluciones Corporativas</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
                  Capacitación empresarial <span className="text-amber-400">de excelencia</span>
                </h2>
                <p className="text-slate-300 text-lg leading-relaxed max-w-xl">
                  Más de 30 años de relación con empresas líderes. Programas personalizados, 
                  modalidad in-company y resultados medibles para tu equipo.
                </p>
              </div>
              <div className="flex flex-col gap-4 lg:flex-shrink-0 w-full lg:w-auto">
                <div className="grid grid-cols-2 gap-3 mb-2">
                  {[
                    ['50+', 'Empresas'],
                    ['500+', 'Profesionales'],
                    ['30+', 'Años de vínculo'],
                    ['100%', 'Compromiso']
                  ].map(([v, l]) => (
                    <div key={l} className="bg-white/10 border border-white/15 rounded-lg px-5 py-3 text-center">
                      <div className="text-2xl font-bold text-amber-400">{v}</div>
                      <div className="text-xs text-slate-400">{l}</div>
                    </div>
                  ))}
                </div>
                <Button asChild size="lg" className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold shadow-lg rounded-lg btn-shine">
                  <Link href="/empresas" className="cta-animate">
                    Ver programa corporativo <ArrowRight className="w-5 h-5 ml-2 cta-arrow" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// GALLERY WRAPPER SECTION
// ──────────────────────────────────────────────
function GalleryWrapper() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="py-24 bg-white">
      <div className="container">
        <div ref={ref} className={cn('text-center mb-16 fade-in-up', isVisible && 'visible')}>
          <span className="inline-block px-4 py-2 rounded-full bg-blue-50 text-[#1e3a5f] font-semibold text-sm mb-4 border border-blue-100">
            Galería
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4 text-slate-800" style={{ fontFamily: 'var(--font-serif)' }}>
            Nuestra <span style={{ color: '#1e3a5f' }}>comunidad</span>
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-lg">
            Momentos que capturan la esencia de nuestra institución.
          </p>
        </div>
        <GallerySection />
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────
// CONTACT SECTION
// ──────────────────────────────────────────────
function ContactSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="contacto" className="py-24 bg-[#f8f9fa]">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <div ref={ref} className={cn('slide-in-left', isVisible && 'visible')}>
            <span className="inline-block px-4 py-2 rounded-full bg-amber-50 text-amber-700 font-semibold text-sm mb-4 border border-amber-100">
              Contacto
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-4 text-slate-800" style={{ fontFamily: 'var(--font-serif)' }}>
              ¿Listo para <span style={{ color: '#1e3a5f' }}>empezar?</span>
            </h2>
            <p className="text-slate-500 mb-8 leading-relaxed text-lg">
              Completá el formulario y nos pondremos en contacto a la brevedad. 
              También podés escribirnos directamente.
            </p>

            <div className="space-y-4">
              {[
                { href: 'tel:+5491130707350', icon: Phone, label: 'Teléfono / WhatsApp', value: '15 3070-7350', color: 'bg-blue-100 text-[#1e3a5f]' },
                { href: 'mailto:swindoncollege2@gmail.com', icon: Mail, label: 'Email', value: 'swindoncollege2@gmail.com', color: 'bg-amber-100 text-amber-700' },
                { href: null, icon: MapPin, label: 'Ubicación', value: 'Carapachay, Buenos Aires, Argentina', color: 'bg-rose-100 text-rose-700' },
              ].map(({ href, icon: Icon, label, value, color }) => {
                const inner = (
                  <div className="flex items-center gap-4 p-5 rounded-xl bg-white border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all group">
                    <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110", color)}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-slate-700">{label}</p>
                      <p className="text-slate-500 text-sm">{value}</p>
                    </div>
                    {href && <ChevronRight className="w-5 h-5 text-slate-400 ml-auto opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />}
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
// MAIN EXPORT
// ──────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <Helmet
        title="Inicio"
        description="Academia de inglés en Carapachay con 35 años de experiencia. Clases para niños, adolescentes y adultos. Preparación para exámenes Cambridge."
      />
      <HeroSection />
      <StatsBar />
      <CoursesSection />
      <AboutSection />
      <BenefitsSection />
      <GalleryWrapper />
      <TestimonialsSection />
      <EmpresasCTA />
      <ContactSection />
    </>
  );
}