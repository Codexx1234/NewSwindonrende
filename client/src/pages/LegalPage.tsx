import { ArrowLeft, BookOpen, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { Helmet } from "@/components/Helmet";

type LegalSection = {
  title: string;
  paragraphs: string[];
  items?: string[];
};

type LegalPageProps = {
  kind: "privacy" | "terms";
};

const privacySections: LegalSection[] = [
  {
    title: "1. Responsable del tratamiento",
    paragraphs: [
      "El responsable del tratamiento de los datos personales recopilados a través de este sitio es NewSwindon / Swindon College, academia de inglés con domicilio en Carapachay, provincia de Buenos Aires, Argentina.",
      "Para consultas sobre privacidad, podés escribirnos a swindoncollege2@gmail.com o comunicarte al 15 3070-7350. Si necesitás que confirmemos la razón social o el domicilio legal exacto del responsable, solicitá esa información por esos mismos medios antes de enviar datos personales.",
    ],
  },
  {
    title: "2. Qué datos podemos recopilar",
    paragraphs: [
      "Cuando completás un formulario de contacto, podemos recibir los datos que decidís proporcionar, como nombre y apellido, correo electrónico, teléfono, nombre de la empresa, cantidad de personas a capacitar, edad del estudiante, nivel de inglés, interés formativo y el contenido de tu consulta.",
      "También podemos recibir información técnica y de procedencia de la visita, como la página desde la que llegaste, el referente o campaña informada en la URL y la dirección de la página anterior. Estos datos se utilizan de forma acotada para atribuir consultas y mejorar la atención. No solicitamos datos sensibles a través de los formularios del sitio.",
    ],
  },
  {
    title: "3. Finalidad y base del tratamiento",
    paragraphs: [
      "Usamos la información para responder consultas, coordinar entrevistas o clases, recomendar propuestas educativas, preparar cotizaciones para empresas, gestionar comunicaciones vinculadas con tu solicitud y mejorar el funcionamiento del sitio y la atención del instituto.",
      "La entrega de los datos es voluntaria, pero algunos campos son necesarios para poder responderte. Si no proporcionás nombre o correo electrónico, es posible que no podamos identificar tu consulta o contactarte. No utilizamos los datos para finalidades incompatibles con aquellas informadas ni para enviar comunicaciones comerciales no solicitadas sin una base válida o sin darte una opción razonable para dejar de recibirlas.",
    ],
  },
  {
    title: "4. Destinatarios, proveedores y conservación",
    paragraphs: [
      "El acceso a los datos queda limitado a las personas que intervienen en la gestión de consultas de NewSwindon y a los proveedores tecnológicos que prestan servicios necesarios para alojar el sitio, procesar formularios o enviar comunicaciones, siempre dentro de la finalidad informada y bajo obligaciones de confidencialidad y seguridad.",
      "Conservamos los datos durante el tiempo necesario para responder la consulta, mantener la relación solicitada y cumplir obligaciones legales. Luego los eliminamos, anonimizamos o restringimos cuando ya no resultan necesarios. No vendemos datos personales.",
    ],
  },
  {
    title: "5. Seguridad y confidencialidad",
    paragraphs: [
      "Aplicamos medidas técnicas y organizativas razonables para proteger la información frente a acceso, alteración, pérdida o divulgación no autorizada. Sin embargo, ningún sistema conectado a Internet puede garantizar seguridad absoluta.",
      "Las métricas visibles en el código actual del sitio son internas y se registran en el backend del instituto. Actualmente no se detecta una integración con Google Analytics, Meta Pixel u otra plataforma publicitaria de seguimiento de terceros. Por ese motivo, este sitio no muestra un banner de cookies de analítica o publicidad. Si en el futuro se incorporan cookies no esenciales o servicios de tracking de terceros, esta política será actualizada y se implementará el mecanismo de información y consentimiento que corresponda antes de su uso.",
    ],
  },
  {
    title: "6. Tus derechos",
    paragraphs: [
      "Podés solicitar información sobre los datos que tenemos, pedir su actualización o rectificación y requerir su supresión cuando corresponda. También podés retirar un consentimiento previamente otorgado, sin que ello afecte la licitud del tratamiento realizado con anterioridad.",
      "Para ejercer estos derechos, escribí a swindoncollege2@gmail.com indicando tu nombre, el correo utilizado y el pedido concreto. Podemos solicitar información adicional para verificar tu identidad y evitar que los datos sean entregados a una persona no autorizada. Responderemos dentro de los plazos aplicables.",
      "La Agencia de Acceso a la Información Pública (AAIP) es el organismo de control de la Ley 25.326. Si considerás que tus derechos fueron vulnerados, podés consultar sus canales oficiales en argentina.gob.ar/aaip/datospersonales.",
    ],
  },
  {
    title: "7. Menores de edad",
    paragraphs: [
      "El instituto ofrece cursos para niños y adolescentes. Cuando una consulta incluya datos de una persona menor de edad, quien complete el formulario declara contar con la responsabilidad parental, tutela o autorización necesaria para hacerlo. Recomendamos no enviar información adicional que no sea necesaria para la consulta.",
    ],
  },
  {
    title: "8. Cambios a esta política",
    paragraphs: [
      "Podemos actualizar esta política para reflejar cambios en el sitio, en los servicios o en la normativa aplicable. La versión vigente será la publicada en esta página, con su fecha de actualización.",
    ],
  },
];

const termsSections: LegalSection[] = [
  {
    title: "1. Alcance",
    paragraphs: [
      "Estos términos regulan el acceso y uso del sitio web de NewSwindon / Swindon College, academia de inglés ubicada en Carapachay, Buenos Aires. El sitio brinda información sobre cursos, preparación para exámenes, talleres, capacitación para empresas y medios de contacto.",
      "El acceso al sitio implica la lectura y aceptación de estos términos. Si no estás de acuerdo, podés dejar de utilizarlo y contactarnos por los canales publicados.",
    ],
  },
  {
    title: "2. Información y formularios",
    paragraphs: [
      "La información del sitio se publica con fines orientativos. La disponibilidad, modalidad, horarios, cupos, aranceles y condiciones de cada propuesta pueden variar y se confirman al momento de la consulta con el instituto.",
      "Los formularios deben completarse con información veraz, actualizada y propia o respecto de la cual cuentes con autorización. El envío de un formulario no constituye inscripción, reserva de vacante, contratación ni aceptación automática de una propuesta.",
    ],
  },
  {
    title: "3. Uso permitido",
    paragraphs: [
      "Podés navegar el sitio y utilizar sus formularios para fines personales, educativos o institucionales legítimos. Te comprometés a no interferir con su funcionamiento, intentar acceder sin autorización a sistemas o datos, introducir código malicioso, suplantar identidades ni utilizar los canales de contacto para enviar contenido ilícito, abusivo o no solicitado.",
    ],
  },
  {
    title: "4. Propiedad intelectual",
    paragraphs: [
      "Los textos, logotipos, marcas, fotografías, ilustraciones, diseños y demás contenidos del sitio pertenecen a NewSwindon o se utilizan con autorización. No se permite reproducir, distribuir, modificar o explotar comercialmente esos contenidos sin autorización previa, salvo los usos permitidos por la legislación vigente.",
    ],
  },
  {
    title: "5. Enlaces y servicios de terceros",
    paragraphs: [
      "El sitio puede incluir enlaces a redes sociales, WhatsApp, mapas u otros servicios externos. Esos servicios tienen sus propias condiciones y políticas de privacidad; NewSwindon no controla sus prácticas ni responde por su disponibilidad o contenido.",
    ],
  },
  {
    title: "6. Disponibilidad y responsabilidad",
    paragraphs: [
      "Procuramos mantener la información y el servicio disponibles, pero no garantizamos que el sitio funcione sin interrupciones, errores o demoras. NewSwindon no será responsable por daños derivados de fallas de conectividad, hechos de terceros o información que el usuario proporcione de forma inexacta, en la medida permitida por la ley.",
      "Nada de estos términos limita derechos que no puedan ser renunciados por la normativa argentina de defensa del consumidor, protección de datos personales u otra norma aplicable.",
    ],
  },
  {
    title: "7. Privacidad",
    paragraphs: [
      "El tratamiento de datos personales se rige por nuestra Política de privacidad, que forma parte de estos términos. Allí se explica qué datos se recopilan mediante los formularios, para qué se utilizan, cómo se protegen y cómo ejercer los derechos de acceso, rectificación y supresión.",
    ],
  },
  {
    title: "8. Cambios y ley aplicable",
    paragraphs: [
      "Podemos modificar estos términos cuando sea necesario. La versión vigente será la publicada en esta página, con su fecha de actualización. Estos términos se interpretan de acuerdo con las leyes de la República Argentina y cualquier controversia se someterá a los tribunales competentes, sin perjuicio de los derechos inderogables que correspondan al usuario.",
    ],
  },
];

export default function LegalPage({ kind }: LegalPageProps) {
  const isPrivacy = kind === "privacy";
  const title = isPrivacy ? "Política de privacidad" : "Términos y condiciones";
  const intro = isPrivacy
    ? "Información clara sobre el tratamiento de los datos que nos compartís al contactarnos."
    : "Las reglas de uso del sitio y de los formularios de NewSwindon, explicadas de forma simple.";
  const sections = isPrivacy ? privacySections : termsSections;

  return (
    <>
      <Helmet title={title} description={`${title} de NewSwindon, academia de inglés en Carapachay.`} />
      <main className="bg-[var(--background)]">
        <section className="page-band relative overflow-hidden py-14 md:py-20">
          <div aria-hidden="true" className="absolute -right-20 top-6 h-64 w-64 rounded-full bg-[var(--accent)]/15 blur-3xl" />
          <div aria-hidden="true" className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-[var(--primary)]/10 blur-3xl" />
          <div className="container relative">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:text-[var(--accent)]">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Volver al inicio
            </Link>
            <div className="mt-10 max-w-3xl">
              <div className="badge-soft inline-flex items-center gap-2">
                {isPrivacy ? <ShieldCheck className="h-4 w-4" aria-hidden="true" /> : <BookOpen className="h-4 w-4" aria-hidden="true" />}
                Información institucional
              </div>
              <h1 className="mt-5 text-4xl leading-tight md:text-6xl">{title}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--muted-foreground)]">{intro}</p>
              <p className="mt-5 text-sm font-medium text-[var(--muted-foreground)]">Última actualización: 20 de agosto de 2026</p>
            </div>
          </div>
        </section>

        <section className="container py-10 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
            <article className="section-shell space-y-9 p-6 md:p-10">
              <div className="rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent)]/8 p-5 text-sm leading-7 text-[var(--foreground)]">
                <strong>Importante:</strong> este texto es un borrador operativo para el sitio y debe ser revisado por un profesional antes de su publicación definitiva, especialmente para confirmar la identidad legal y el domicilio del responsable.
              </div>
              {sections.map((section) => (
                <section key={section.title}>
                  <h2 className="text-2xl md:text-3xl">{section.title}</h2>
                  <div className="mt-4 space-y-4 text-base leading-8 text-[var(--muted-foreground)]">
                    {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                  {section.items && (
                    <ul className="mt-4 space-y-3 text-[var(--muted-foreground)]">
                      {section.items.map((item) => <li key={item} className="flex gap-3"><CheckCircle2 className="mt-1 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden="true" />{item}</li>)}
                    </ul>
                  )}
                </section>
              ))}
            </article>

            <aside className="section-shell p-6 lg:sticky lg:top-24">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">¿Tenés una consulta?</p>
              <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">Escribinos y te ayudamos con cualquier duda sobre tus datos, cursos o condiciones de inscripción.</p>
              <a href="mailto:swindoncollege2@gmail.com" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:text-[var(--accent)]">
                <Mail className="h-4 w-4" aria-hidden="true" />
                Contactar al instituto
              </a>
              <div className="mt-6 border-t border-border pt-5 text-sm leading-7 text-[var(--muted-foreground)]">
                <Link href="/politica-de-privacidad" className="block font-semibold text-[var(--primary)] hover:text-[var(--accent)]">Política de privacidad</Link>
                <Link href="/terminos-y-condiciones" className="mt-3 block font-semibold text-[var(--primary)] hover:text-[var(--accent)]">Términos y condiciones</Link>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}
