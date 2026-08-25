import { useEffect, useRef, useState } from "react";
import { Bot, MessageCircle, Send, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
}

const INITIAL_MESSAGE: Message = {
  id: "welcome",
  content:
    "¡Hola! Soy el asistente virtual de NewSwindon. Puedo ayudarte con cursos, edades, exámenes Cambridge, propuestas para empresas y formas de contacto.",
  role: "assistant",
  timestamp: new Date(),
};

const QUICK_QUESTIONS = [
  "¿Qué cursos ofrecen?",
  "¿Desde qué edad se puede empezar?",
  "¿Preparan para Cambridge?",
  "¿Tienen capacitación para empresas?",
];

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const chatMutation = trpc.chatbot.ask.useMutation();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: messages.length > 1 ? "smooth" : "auto",
      block: "end",
    });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      inputRef.current?.focus();
      return;
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      launcherRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  const handleSend = async (messageText?: string) => {
    const text = messageText?.trim() || input.trim();
    if (!text || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: text,
      role: "user",
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await chatMutation.mutateAsync({ message: text });

      const responseText =
        typeof response.response === "string" ? response.response.trim() : "";
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: responseText || "Lo siento, no pude procesar tu consulta.",
        role: "assistant",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content:
          "Disculpá, hubo un error al procesar tu consulta. Intentá de nuevo o escribinos por WhatsApp.",
        role: "assistant",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-4 right-auto z-[100] flex h-14 w-14 items-center justify-center rounded-full border border-white/15 text-white shadow-[0_18px_40px_rgba(11,26,40,0.28)] transition-all duration-300 md:bottom-20 md:left-auto md:right-6",
          "bg-[linear-gradient(135deg,var(--primary),#21476d)] hover:scale-110 hover:shadow-[0_24px_44px_rgba(11,26,40,0.34)]",
          isOpen && "rotate-90"
        )}
        aria-label={isOpen ? "Cerrar chat" : "Abrir chat"}
        aria-expanded={isOpen}
        aria-controls="chatbot-panel"
        data-testid="chatbot-launcher"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>

      <div
        id="chatbot-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chatbot-title"
        aria-describedby="chatbot-description"
        aria-busy={isTyping}
        aria-hidden={!isOpen}
        className={cn("chatbot-container", isOpen ? "open" : "closed")}
        style={{ zIndex: 90 }}
      >
        <div className="gradient-primary relative border-b border-white/10 px-5 py-4 text-white">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="absolute right-4 top-4 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/12 bg-white/10 p-2 text-white/82 leading-none transition-colors hover:bg-white/16 hover:text-white"
            aria-label="Cerrar chat"
            data-testid="chatbot-header-close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-3 pr-12">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/12 shadow-inner shadow-black/10">
              <Bot className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="chatbot-title"
                  className="text-base font-semibold tracking-tight"
                >
                  Asistente NewSwindon
                </h3>
                <span className="dark-glass-chip px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  En línea
                </span>
              </div>

              <p
                id="chatbot-description"
                className="mb-0 mt-1 text-sm leading-5 text-white/88"
              >
                Responde rápido sobre cursos, edades, exámenes y opciones para
                empresas.
              </p>
            </div>
          </div>
        </div>

        <ScrollArea
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="min-h-0 flex-1 overscroll-contain bg-[linear-gradient(180deg,rgba(255,255,255,0.78),rgba(247,243,235,0.64))] px-4 py-4"
        >
          <div className="space-y-4 pb-1">
            {messages.map(message => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-2",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-[rgba(23,50,77,0.08)] bg-white shadow-sm">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-[82%] rounded-[20px] px-4 py-3 text-sm leading-6 shadow-sm",
                    message.role === "user"
                      ? "rounded-br-md bg-[linear-gradient(135deg,var(--primary),#21476d)] text-white shadow-[0_14px_30px_-22px_rgba(15,41,66,0.9)]"
                      : "rounded-bl-md border border-[rgba(23,50,77,0.08)] bg-white text-[var(--foreground)]"
                  )}
                >
                  <p className="m-0 whitespace-pre-wrap">{message.content}</p>
                </div>

                {message.role === "user" && (
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[var(--primary)] shadow-sm">
                    <User className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div
                className="flex justify-start gap-2"
                role="status"
                aria-label="El asistente está escribiendo"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-[rgba(23,50,77,0.08)] bg-white shadow-sm">
                  <Bot className="h-4 w-4 text-primary" />
                </div>

                <div className="rounded-2xl rounded-bl-md border border-[rgba(23,50,77,0.08)] bg-white px-4 py-3 shadow-sm">
                  <div className="flex gap-1">
                    <span
                      className="h-2 w-2 animate-bounce rounded-full bg-primary/60"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="h-2 w-2 animate-bounce rounded-full bg-primary/60"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="h-2 w-2 animate-bounce rounded-full bg-primary/60"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <div
          className="shrink-0 border-t border-[rgba(23,50,77,0.08)] bg-white/70 px-4 py-3 backdrop-blur-sm"
          role="group"
          aria-label="Preguntas frecuentes"
        >
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
            Preguntas frecuentes
          </p>

          <div className="flex flex-wrap gap-2">
            {QUICK_QUESTIONS.map(question => (
              <button
                key={question}
                type="button"
                disabled={isTyping}
                onClick={() => handleSend(question)}
                className="min-h-11 rounded-full border border-[rgba(23,50,77,0.12)] bg-white px-3 py-1.5 text-left text-[12px] font-medium leading-4 text-[var(--foreground)] shadow-[0_10px_24px_-22px_rgba(15,41,66,0.8)] transition-colors hover:border-[var(--accent)] hover:bg-[rgba(199,118,62,0.08)] hover:text-[var(--primary)]"
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        <div className="shrink-0 border-t border-[rgba(23,50,77,0.08)] bg-white/90 p-4 backdrop-blur-sm">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
            Escribí tu consulta
          </p>

          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribí tu consulta..."
              disabled={isTyping}
              aria-label="Mensaje para el asistente"
              className="input-focus h-11 flex-1 rounded-xl border-[rgba(23,50,77,0.12)] px-4 text-sm shadow-none"
            />

            <Button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              size="icon"
              aria-label="Enviar mensaje"
              className="h-11 w-11 flex-shrink-0 rounded-xl border border-[rgba(15,41,66,0.08)] bg-[linear-gradient(135deg,var(--primary),#21476d)] text-white shadow-[0_16px_32px_-22px_rgba(15,41,66,0.95)] hover:bg-[linear-gradient(135deg,var(--primary),#28527a)] hover:shadow-[0_20px_36px_-22px_rgba(15,41,66,0.95)] disabled:border-transparent disabled:bg-[var(--muted)] disabled:text-[var(--muted-foreground)] disabled:shadow-none"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
