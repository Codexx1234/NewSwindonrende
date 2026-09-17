import handlebars from "handlebars";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { ENV } from "./env";
import { fetchWithTimeout, withTimeout } from "./http";
import { logger, serializeError } from "./logger";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EMAIL_REQUEST_TIMEOUT_MS = 10_000;
const ARGENTINA_TIME_ZONE = "America/Argentina/Buenos_Aires";
const GMAIL_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GMAIL_SEND_URL =
  "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";
const DEFAULT_SITE_URL = "https://newswindon-web.onrender.com";
const DEFAULT_WHATSAPP_NUMBER = "5491130707350";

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
let gmailAccessToken: { token: string; expiresAt: number } | null = null;

export const isGmailApiConfigured = () =>
  Boolean(
    ENV.gmailClientId &&
      ENV.gmailClientSecret &&
      ENV.gmailRefreshToken &&
      ENV.gmailUser
  );

export const isSmtpConfigured = () =>
  Boolean(ENV.smtpHost && ENV.smtpUser && ENV.smtpPass);

export const isResendConfigured = () =>
  Boolean(ENV.resendApiKey && ENV.emailFrom);

export const isEmailConfigured = () =>
  Boolean(
    ENV.emailFrom &&
      (isGmailApiConfigured() || isSmtpConfigured() || ENV.resendApiKey)
  );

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

function base64UrlEncode(value: string) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function encodeHeader(value: string) {
  return /^[\x20-\x7E]*$/.test(value)
    ? value
    : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function siteUrl(pathname = "") {
  const baseUrl = (ENV.publicSiteUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  return `${baseUrl}${pathname}`;
}

function whatsappUrl(phone?: string, text?: string) {
  const digits = phone?.replace(/\D/g, "") || DEFAULT_WHATSAPP_NUMBER;
  const normalized = digits.startsWith("54") ? digits : `54${digits}`;
  const message = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${normalized}${message}`;
}

function buildMimeMessage(options: {
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}) {
  const boundary = `newswindon-${crypto.randomUUID()}`;
  const headers = [
    `From: ${options.from}`,
    `To: ${options.to}`,
    `Subject: ${encodeHeader(options.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ...(options.replyTo ? [`Reply-To: ${options.replyTo}`] : []),
  ];

  return [
    ...headers,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 8bit",
    "",
    options.text,
    "",
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: 8bit",
    "",
    options.html,
    "",
    `--${boundary}--`,
    "",
  ].join("\r\n");
}

async function getGmailAccessToken() {
  const now = Date.now();
  if (gmailAccessToken && gmailAccessToken.expiresAt - 60_000 > now) {
    return gmailAccessToken.token;
  }

  const response = await fetchWithTimeout(
    GMAIL_TOKEN_URL,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: ENV.gmailClientId,
        client_secret: ENV.gmailClientSecret,
        refresh_token: ENV.gmailRefreshToken,
        grant_type: "refresh_token",
      }),
    },
    EMAIL_REQUEST_TIMEOUT_MS
  );
  const body = (await response.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };

  if (!response.ok || !body.access_token) {
    logger.error(
      {
        status: response.status,
        providerError: body.error,
        providerMessage: body.error_description,
      },
      "Gmail API token refresh failed"
    );
    return null;
  }

  gmailAccessToken = {
    token: body.access_token,
    expiresAt: now + (body.expires_in ?? 3_600) * 1_000,
  };
  return gmailAccessToken.token;
}

async function sendViaGmailApi(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}) {
  const accessToken = await getGmailAccessToken();
  if (!accessToken) return null;

  const raw = base64UrlEncode(
    buildMimeMessage({
      from: ENV.emailFrom,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
      replyTo: options.replyTo,
    })
  );

  const response = await fetchWithTimeout(
    GMAIL_SEND_URL,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    },
    EMAIL_REQUEST_TIMEOUT_MS
  );
  const body = (await response.json().catch(() => ({}))) as {
    id?: string;
    error?: { message?: string; status?: string };
  };

  if (!response.ok || !body.id) {
    logger.error(
      {
        to: maskEmail(options.to),
        status: response.status,
        providerError: body.error?.status,
        providerMessage: body.error?.message,
      },
      "Gmail API rejected delivery"
    );
    return null;
  }

  logger.info(
    { to: maskEmail(options.to), messageId: body.id },
    "Email sent successfully via Gmail API"
  );
  return body;
}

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

    if (isGmailApiConfigured()) {
      return await sendViaGmailApi({
        to: options.to,
        subject: options.subject,
        html,
        text,
        replyTo: options.replyTo,
      });
    }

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
  idempotencyKey?: string,
  details?: {
    contactType?: string;
    courseInterest?: string;
  }
) => {
  const isEmpresa = details?.contactType?.toLowerCase() === "empresa";
  return sendEmail({
    to,
    subject: "Recibimos tu consulta | NewSwindon",
    template: "student-confirmation",
    context: {
      fullName,
      courseInterest: details?.courseInterest,
      isEmpresa,
      nextStepTitle: isEmpresa
        ? "Preparamos una propuesta para tu equipo"
        : "Vamos a orientarte con el curso indicado",
      nextStepText: isEmpresa
        ? "Revisamos cantidad de personas, objetivos y nivel para proponerte una capacitación clara y posible de sostener."
        : "Te vamos a responder con una recomendación según edad, nivel, objetivo y disponibilidad.",
      programsUrl: siteUrl("/#cursos"),
      whatsappUrl: whatsappUrl(
        undefined,
        `Hola NewSwindon, soy ${fullName}. Quería sumar información a mi consulta.`
      ),
    },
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
  const adminContactUrl = contactData.id
    ? siteUrl(`/admin/contacts?id=${contactData.id}`)
    : siteUrl("/admin/contacts");
  const mailSubject = `Re: Tu consulta en NewSwindon`;
  const mailBody = `Hola ${contactData.fullName}, gracias por escribirnos a NewSwindon.`;
  const replyByEmailUrl = `mailto:${contactData.email}?subject=${encodeURIComponent(
    mailSubject
  )}&body=${encodeURIComponent(mailBody)}`;
  const replyByWhatsAppUrl = contactData.phone
    ? whatsappUrl(
        contactData.phone,
        `Hola ${contactData.fullName}, te escribimos de NewSwindon por tu consulta.`
      )
    : "";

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
      adminContactUrl,
      replyByEmailUrl,
      replyByWhatsAppUrl,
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
