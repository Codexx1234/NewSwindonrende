/**
 * LLM helper - usa Google Gemini (gratis) en lugar de la API de Manus
 * API key gratis en: https://aistudio.google.com/app/apikey
 */
import { ENV } from "./env";
import { fetchWithTimeout } from "./http";
import { logger } from "./logger";

export type Role = "system" | "user" | "assistant";

export type Message = {
  role: Role;
  content: string;
};

export type InvokeParams = {
  messages: Message[];
  maxTokens?: number;
};

export type InvokeResult = {
  choices: Array<{
    message: {
      role: Role;
      content: string;
    };
  }>;
};

export async function invokeLLM(params: InvokeParams): Promise<InvokeResult> {
  const { messages, maxTokens = 1024 } = params;

  // Si no hay API key, usar respuesta basada en FAQs solamente (fallback)
  if (!ENV.geminiApiKey) {
    logger.warn(
      "[LLM] GEMINI_API_KEY no configurada, usando respuesta de fallback"
    );
    return {
      choices: [
        {
          message: {
            role: "assistant",
            content:
              "¡Hola! Por favor escribinos al WhatsApp 15 3070-7350 o usá el formulario de contacto.",
          },
        },
      ],
    };
  }

  // Construir prompt para Gemini (combina system + mensajes)
  const systemMessage = messages.find(m => m.role === "system");
  const userMessages = messages.filter(m => m.role !== "system");

  const contents = userMessages.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: 0.7,
    },
  };

  if (systemMessage) {
    body.systemInstruction = {
      parts: [{ text: systemMessage.content }],
    };
  }

  const response = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${ENV.geminiApiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    await response.arrayBuffer();
    logger.error({ status: response.status }, "Gemini API error");
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text =
    data.candidates?.[0]?.content?.parts?.[0]?.text ??
    "¡Hola! Por favor escribinos al WhatsApp 15 3070-7350.";

  return {
    choices: [
      {
        message: { role: "assistant", content: text },
      },
    ],
  };
}
