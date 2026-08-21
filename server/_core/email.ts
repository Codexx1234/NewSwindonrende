import handlebars from "handlebars";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Resend } from "resend";
import { ENV } from "./env";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface EmailOptions {
  to: string;
  subject: string;
  template:
    | "student-confirmation"
    | "admin-notification"
    | "appointment-confirmation"
    | "appointment-cancellation"
    | "contact-confirmation";
  context: Record<string, any>;
  replyTo?: string;
  idempotencyKey?: string;
}

let resendClient: Resend | null | undefined;

const getResendClient = () => {
  if (resendClient !== undefined) return resendClient;

  resendClient = ENV.resendApiKey ? new Resend(ENV.resendApiKey) : null;
  if (!resendClient) {
    console.warn(
      "[Email] RESEND_API_KEY no está configurada. Los emails se omitirán de forma segura."
    );
  }
  return resendClient;
};

const loadTemplate = (templateName: string) => {
  try {
    const templateFile = `${templateName}.html`;
    const templatePath = [
      path.join(__dirname, "..", "emails", templateFile),
      path.join(process.cwd(), "server", "emails", templateFile),
      path.join(process.cwd(), "dist", "emails", templateFile),
    ].find((candidate) => fs.existsSync(candidate));

    if (!templatePath) {
      console.warn(`[Email] Template not found: ${templateFile}`);
      return `<h1>{{subject}}</h1><p>{{message}}</p>`;
    }
    return fs.readFileSync(templatePath, "utf-8");
  } catch (error) {
    console.error(`[Email] Error loading template ${templateName}:`, error);
    return `<h1>{{subject}}</h1><p>{{message}}</p>`;
  }
};

const htmlToText = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>(\s*)/gi, "\n")
    .replace(/<\/p>|<\/div>|<\/tr>|<\/h[1-6]>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const sendEmail = async (options: EmailOptions) => {
  const resend = getResendClient();
  if (!resend) {
    console.warn(`[Email] Skipping email to ${options.to} - Resend not configured`);
    return null;
  }
  if (!ENV.emailFrom) {
    console.warn(`[Email] Skipping email to ${options.to} - EMAIL_FROM not configured`);
    return null;
  }

  try {
    if (!options.to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(options.to)) {
      console.error(`[Email] Invalid email address: ${options.to}`);
      return null;
    }

    if (options.replyTo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(options.replyTo)) {
      console.error(`[Email] Invalid reply-to address: ${options.replyTo}`);
      return null;
    }

    const baseTemplateSource = loadTemplate("base-template");
    const contentTemplateSource = loadTemplate(options.template);
    const currentYear = new Date().getFullYear();
    const context = { ...options.context, currentYear };

    const contentTemplate = handlebars.compile(contentTemplateSource);
    const bodyHtml = contentTemplate(context);
    const baseTemplate = handlebars.compile(baseTemplateSource);
    const html = baseTemplate({
      ...context,
      body: bodyHtml,
      subject: options.subject,
    });

    const fromEmail = ENV.emailFrom;
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [options.to],
      subject: options.subject,
      html,
      text: htmlToText(html),
      ...(options.replyTo ? { replyTo: options.replyTo } : {}),
      ...(options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : {}),
    });

    if (error) {
      console.error(
        `[Email] Failed to send to ${options.to}:`,
        JSON.stringify(error, null, 2)
      );
      return null;
    }

    console.log(`[Email] Successfully sent to ${options.to} (ID: ${data?.id})`);
    return data;
  } catch (error: any) {
    console.error(`[Email] Failed to send email to ${options.to}:`, error?.message || error);
    return null;
  }
};

/** Envía una confirmación al usuario que completó el formulario. */
export const sendContactConfirmation = async (
  to: string,
  fullName: string,
  replyTo?: string,
  idempotencyKey?: string
) => {
  return sendEmail({
    to,
    subject: "Recibimos tu consulta | NewSwindon",
    template: "student-confirmation",
    context: { fullName },
    replyTo,
    idempotencyKey,
  });
};

/** Envía a la academia una notificación completa y accionable. */
export const sendAdminNotification = async (
  adminEmail: string,
  contactData: {
    id?: number;
    fullName: string;
    email: string;
    phone?: string;
    contactType: string;
    contactTypeLabel?: string;
    companyName?: string;
    employeeCount?: string;
    age?: string;
    currentLevel?: string;
    courseInterest?: string;
    message?: string;
    source?: string;
    date?: string;
    idempotencyKey?: string;
  }
) => {
  return sendEmail({
    to: adminEmail,
    subject: `Nueva consulta de ${contactData.fullName} | NewSwindon`,
    template: "admin-notification",
    context: {
      ...contactData,
      isEmpresa: contactData.contactType.toLowerCase() === "empresa",
      contactTypeLabel:
        contactData.contactTypeLabel ||
        (contactData.contactType.toLowerCase() === "empresa"
          ? "Consulta empresarial"
          : "Consulta individual"),
      phoneRaw: contactData.phone ? contactData.phone.replace(/\D/g, "") : "",
      date: contactData.date || new Date().toLocaleString("es-AR"),
    },
    replyTo: contactData.email,
    idempotencyKey: contactData.idempotencyKey,
  });
};
