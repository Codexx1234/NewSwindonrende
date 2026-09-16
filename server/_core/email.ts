import handlebars from "handlebars";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { ENV } from "./env";
import { withTimeout } from "./http";
import { logger, serializeError } from "./logger";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EMAIL_REQUEST_TIMEOUT_MS = 10_000;
const ARGENTINA_TIME_ZONE = "America/Argentina/Buenos_Aires";

function maskEmail(value: string) {
  const [localPart, domain] = value.split("@");
  if (!localPart || !domain) return "[REDACTED]";
  return `${localPart.slice(0, 1)}***@${domain}`;
}

interface EmailOptions {
  to: string;
  subject: string;
  template:
    | "student-confirmation"
    | "admin-notification"
    | "system-test"
    | "appointment-confirmation"
    | "appointment-cancellation";
  context: Record<string, unknown>;
  replyTo?: string;
  idempotencyKey?: string;
}

let resendClient: Resend | null | undefined;
let smtpTransporter: ReturnType<typeof nodemailer.createTransport> | null | undefined;

export const isSmtpConfigured = () =>
  Boolean(ENV.smtpHost && ENV.smtpUser && ENV.smtpPass);

export const isResendConfigured = () =>
  Boolean(ENV.resendApiKey && ENV.emailFrom);

export const isEmailConfigured = () =>
  Boolean(ENV.emailFrom && (isSmtpConfigured() || ENV.resendApiKey));

const getSmtpTransporter = () => {
  if (smtpTransporter !== undefined) return smtpTransporter;

  if (!isSmtpConfigured()) {
    smtpTransporter = null;
    return smtpTransporter;
  }

  const port = ENV.smtpPort ?? 465;
  smtpTransporter = nodemailer.createTransport({
    host: ENV.smtpHost,
    port,
    secure: ENV.smtpSecure ?? port === 465,
    auth: {
      user: ENV.smtpUser,
      pass: ENV.smtpPass,
    },
  });

  return smtpTransporter;
};

const getResendClient = () => {
  if (resendClient !== undefined) return resendClient;

  resendClient = ENV.resendApiKey ? new Resend(ENV.resendApiKey) : null;
  if (!resendClient) {
    logger.warn(
      "[Email] RESEND_API_KEY no está configurada. Los emails se omitirán de forma segura."
    );
  }
  return resendClient;
};

const loadTemplate = (templateName: EmailOptions["template"] | "base-template") => {
  try {
    const templateFile = `${templateName}.html`;
    const templatePath = [
      path.join(__dirname, "..", "emails", templateFile),
      path.join(process.cwd(), "server", "emails", templateFile),
      path.join(process.cwd(), "dist", "emails", templateFile),
    ].find(candidate => fs.existsSync(candidate));

    if (!templatePath) {
      logger.warn({ template: templateFile }, "Email template not found");
      return `<h1>{{subject}}</h1><p>{{message}}</p>`;
    }
    return fs.readFileSync(templatePath, "utf-8");
  } catch (error) {
    logger.error(
      { err: serializeError(error), template: templateName },
      "Email template loading failed"
    );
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
  if (!ENV.emailFrom) {
    logger.warn(
      { to: maskEmail(options.to) },
      "Email skipped because EMAIL_FROM is not configured"
    );
    return null;
  }

  try {
    if (!options.to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(options.to)) {
      logger.warn({ to: maskEmail(options.to) }, "Invalid email address");
      return null;
    }

    if (
      options.replyTo &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(options.replyTo)
    ) {
      logger.warn(
        { replyTo: maskEmail(options.replyTo) },
        "Invalid reply-to address"
      );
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
    const text = htmlToText(html);
    const smtp = getSmtpTransporter();

    if (smtp) {
      const delivery = (await withTimeout(
        smtp.sendMail({
          from: ENV.emailFrom,
          to: options.to,
          subject: options.subject,
          html,
          text,
          ...(options.replyTo ? { replyTo: options.replyTo } : {}),
        }),
        "SMTP email delivery",
        EMAIL_REQUEST_TIMEOUT_MS
      )) as { messageId?: string };

      logger.info(
        { to: maskEmail(options.to), messageId: delivery.messageId },
        "Email sent successfully via SMTP"
      );
      return delivery;
    }

    const resend = getResendClient();
    if (!resend) {
      logger.warn(
        { to: maskEmail(options.to) },
        "Email skipped because no email provider is configured"
      );
      return null;
    }

    const { data, error } = await withTimeout(
      resend.emails.send(
        {
          from: ENV.emailFrom,
          to: [options.to],
          subject: options.subject,
          html,
          text,
          ...(options.replyTo ? { replyTo: options.replyTo } : {}),
        },
        options.idempotencyKey
          ? { idempotencyKey: options.idempotencyKey }
          : undefined
      ),
      "Resend email delivery",
      EMAIL_REQUEST_TIMEOUT_MS
    );

    if (error) {
      logger.error(
        {
          to: maskEmail(options.to),
          providerError: serializeError(error),
        },
        "Email provider rejected delivery"
      );
      return null;
    }

    logger.info(
      { to: maskEmail(options.to), messageId: data?.id },
      "Email sent successfully via Resend"
    );
    return data;
  } catch (error) {
    logger.error(
      { err: serializeError(error), to: maskEmail(options.to) },
      "Email delivery failed"
    );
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
      date:
        contactData.date ||
        new Date().toLocaleString("es-AR", {
          timeZone: ARGENTINA_TIME_ZONE,
        }),
    },
    replyTo: contactData.email,
    idempotencyKey: contactData.idempotencyKey,
  });
};
