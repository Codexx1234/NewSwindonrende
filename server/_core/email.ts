import handlebars from "handlebars";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Resend } from "resend";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const resend = new Resend(process.env.RESEND_API_KEY || "");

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
}

let isEnabled = true;

if (!process.env.RESEND_API_KEY) {
  console.warn(
    "[Email] RESEND_API_KEY not set. Email sending will be skipped."
  );
  isEnabled = false;
}

const loadTemplate = (templateName: string) => {
  try {
    const templatePath = path.join(
      __dirname,
      "..",
      "emails",
      `${templateName}.html`
    );
    if (!fs.existsSync(templatePath)) {
      console.warn(`[Email] Template not found: ${templatePath}`);
      return `<html><body><h1>{{subject}}</h1><p>{{message}}</p></body></html>`;
    }
    return fs.readFileSync(templatePath, "utf-8");
  } catch (error) {
    console.error(`[Email] Error loading template ${templateName}:`, error);
    return `<html><body><h1>{{subject}}</h1><p>{{message}}</p></body></html>`;
  }
};

export const sendEmail = async (options: EmailOptions) => {
  if (!isEnabled) {
    console.warn(
      `[Email] Skipping email to ${options.to} - Resend not configured`
    );
    console.warn(
      `[Email] To enable emails, set RESEND_API_KEY in .env (or Render secrets)`
    );
    // Return a mock success for development
    return { id: 'mock-email-id', from: 'mock@newswindon.com', to: [options.to], created: true };
  }

  try {
    // Validate email address
    if (!options.to || !options.to.includes("@")) {
      console.error(`[Email] Invalid email address: ${options.to}`);
      return null;
    }

    const baseTemplateSource = loadTemplate("base-template");
    const contentTemplateSource = loadTemplate(options.template);

    const contentTemplate = handlebars.compile(contentTemplateSource);
    const bodyHtml = contentTemplate({
      ...options.context,
      currentYear: new Date().getFullYear(),
    });

    const baseTemplate = handlebars.compile(baseTemplateSource);
    const html = baseTemplate({
      ...options.context,
      body: bodyHtml,
      subject: options.subject,
      currentYear: new Date().getFullYear(),
    });

    const fromEmail =
      process.env.EMAIL_FROM || "NewSwindon <onboarding@resend.dev>";

    console.log(`[Email] Sending email to ${options.to} from ${fromEmail}...`);

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [options.to],
      subject: options.subject,
      html,
    });

    if (error) {
      console.error(`[Email] ❌ Failed to send to ${options.to}:`, JSON.stringify(error, null, 2));
      return null;
    }

    console.log(`[Email] ✅ Successfully sent to ${options.to} (ID: ${data?.id})`);
    return data;
  } catch (error: any) {
    console.error(`[Email] ❌ Failed to send email to ${options.to}:`, error.message);
    return null;
  }
};

/**
 * Envía email de confirmación al usuario que completó el formulario
 */
export const sendContactConfirmation = async (to: string, fullName: string) => {
  return sendEmail({
    to,
    subject: "¡Gracias por contactarnos! 🎓 NewSwindon",
    template: "student-confirmation",
    context: { fullName },
  });
};

/**
 * Envía notificación al administrador sobre un nuevo contacto
 */
export const sendAdminNotification = async (
  adminEmail: string,
  contactData: {
    fullName: string;
    email: string;
    phone?: string;
    contactType: string;
    companyName?: string;
    employeeCount?: string;
    age?: string;
    currentLevel?: string;
    courseInterest?: string;
    message?: string;
    source?: string;
    date?: string;
  }
) => {
  return sendEmail({
    to: adminEmail,
    subject: `📬 Nuevo contacto: ${contactData.fullName}`,
    template: "admin-notification",
    context: {
      ...contactData,
      isEmpresa: contactData.contactType === "empresa",
      phoneRaw: contactData.phone
        ? contactData.phone.replace(/\D/g, "")
        : "",
      date: contactData.date || new Date().toLocaleString("es-AR"),
    },
  });
};

