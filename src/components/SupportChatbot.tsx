import { useEffect, useRef, useState } from "react";
import { MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { CAUSE_LABELS, TRACK_LABELS, YEAR_LABELS } from "../data/studyContent";
import type { AssessmentData, ChatMessage } from "../types/study";

interface SupportChatbotProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  assessment: AssessmentData | null;
  completedSessions: number;
}

const CHAT_STORAGE_KEY = "nabd_chat_history_v1";

const INITIAL_WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "أهلاً بك في خدمة عملاء ودعم منصة «نبض الفصول» على مدار الساعة. يمكنني مساعدتك في استخدام أدوات المنصة أو إعداد خطة عملية للتغلب على تشتت الانتباه والمذاكرة بتركيز. كيف أساعدك الآن؟",
  timestamp: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }),
};

const QUICK_PROMPTS = [
  "كيف أستخدم أدوات منصة نبض الفصول؟",
  "كيف أتغلب على تشتت الهاتف أثناء المذاكرة؟",
  "رتّب لي خطة جلسة تركيز 25 دقيقة لمادة صعبة",
  "أشعر بالقلق والتسويف قبل الامتحان، ما الحل؟",
];

export function SupportChatbot({
  isOpen,
  onOpenChange,
  pendingPrompt,
  onConsumePendingPrompt,
  assessment,
  completedSessions,
}: SupportChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [INITIAL_WELCOME];
  });

  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sendMessageRef = useRef<(text: string) => void>(() => {});

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isStreaming) return;

    setErrorMsg(null);
    const nowTime = new Date().toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      timestamp: nowTime,
    };

    const assistantId = `a-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: "assistant",
      text: "",
      timestamp: nowTime,
    };

    const historyPayload = [...messages, userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    setInput("");
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyPayload,
          context: {
            studentName: assessment?.studentName,
            academicYear: assessment ? YEAR_LABELS[assessment.academicYear] : undefined,
            track: assessment ? TRACK_LABELS[assessment.track] : undefined,
            causes: assessment?.causes.map((c) => CAUSE_LABELS[c]),
            completedSessions,
          },
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!response.ok || contentType.includes("application/json")) {
        const errData = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || "تعذر الاتصال بخدمة المستشار الذكي.");
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("تعذر قراءة الاستجابة المباشرة من الخادم.");
      }

      const decoder = new TextDecoder("utf-8");
      let buffer = "";
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const parsed = JSON.parse(jsonStr) as {
              text?: string;
              done?: boolean;
              error?: string;
            };

            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              accumulatedText += parsed.text;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, text: accumulatedText } : m))
              );
            }
          } catch (innerErr) {
            if (innerErr instanceof Error && innerErr.message !== "Unexpected end of JSON input") {
              throw innerErr;
            }
          }
        }
      }

      if (!accumulatedText.trim()) {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setErrorMsg("لم يصل رد نصي من المستشار الذكي. يرجى إعادة المحاولة.");
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      setErrorMsg(
        err instanceof Error ? err.message : "حدث خطأ أثناء الاتصال بخدمة العملاء الذكية."
      );
    } finally {
      setIsStreaming(false);
    }
  };

  sendMessageRef.current = sendMessage;

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      const promptToSend = pendingPrompt;
      onConsumePendingPrompt();
      sendMessageRef.current(promptToSend);
    }
  }, [isOpen, pendingPrompt, onConsumePendingPrompt]);

  const handleResetChat = () => {
    if (isStreaming) return;
    setMessages([INITIAL_WELCOME]);
    setErrorMsg(null);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="فتح شات خدمة العملاء والدعم الذكي"
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white shadow-lg text-sm font-semibold transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="whitespace-nowrap">خدمة العملاء 24/7</span>
        </button>
      )}

      {isOpen && (
        <aside
          aria-label="نافذة المستشار الذكي وخدمة العملاء"
          className="fixed bottom-4 left-4 z-50 w-[min(410px,calc(100vw-2rem))] h-[min(560px,calc(100vh-3rem))] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[var(--ink-primary)] truncate">
                المستشار الذكي وخدمة العملاء
              </h2>
              <p className="text-xs text-[var(--ink-muted)] truncate">
                دعم فني وأكاديمي متاح على مدار الساعة
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                disabled={isStreaming}
                title="بدء محادثة جديدة"
                aria-label="بدء محادثة جديدة"
                className="p-2 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer disabled:opacity-40"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                title="إغلاق"
                aria-label="إغلاق نافذة الدردشة"
                className="p-2 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-[var(--bg-canvas)]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? "bg-[var(--accent-gold)] text-white"
                        : "bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--ink-primary)]"
                    }`}
                  >
                    {msg.text || (isStreaming && !isUser ? "يكتب المستشار..." : "")}
                  </div>
                  <span className="text-[11px] text-[var(--ink-muted)] mt-1 px-1 tabular-nums">
                    {isUser ? "أنت" : "المستشار الذكي"} · {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {messages.length <= 1 && !isStreaming && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-semibold text-[var(--ink-muted)]">
                  اقتراحات سريعة للبدء:
                </p>
                <div className="flex flex-col gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="text-right text-xs font-medium px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-gold)] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
              >
                {errorMsg}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              placeholder="اكتب سؤالك أو استفسارك هنا..."
              className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
            />
            <button
              type="submit"
              disabled={isStreaming || !input.trim()}
              aria-label="إرسال الرسالة"
              className="p-2.5 rounded-lg bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white transition-colors disabled:opacity-45 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
