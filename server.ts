import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "1mb" }));

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

interface StudentContext {
  studentName?: string;
  academicYear?: string;
  track?: string;
  causes?: string[];
  completedSessions?: number;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function buildSystemInstruction(context?: StudentContext): string {
  const contextLines: string[] = [];
  if (context?.studentName) {
    contextLines.push(`اسم الطالب: ${context.studentName}`);
  }
  if (context?.academicYear) {
    contextLines.push(`الفرقة الدراسية: ${context.academicYear}`);
  }
  if (context?.track) {
    contextLines.push(`المسار التعليمي المفضل: ${context.track}`);
  }
  if (context?.causes && context.causes.length > 0) {
    contextLines.push(`أبرز أسباب التشتت المسجلة: ${context.causes.join("، ")}`);
  }
  if (typeof context?.completedSessions === "number") {
    contextLines.push(`عدد جلسات التركيز المنجزة اليوم/الأسبوع: ${context.completedSessions}`);
  }

  const contextSection =
    contextLines.length > 0
      ? `\nبيانات الطالب الحالية من المنصة:\n${contextLines.join("\n")}`
      : "";

  return `أنت "المستشار الذكي" لمنصة "نبض الفصول" التعليمية، وتعمل في خدمة العملاء والدعم الأكاديمي على مدار الساعة (24/7).

مهامك الأساسية:
1. خدمة العملاء وشرح مميزات منصة "نبض الفصول":
   - استوديو التركيز (مؤقت بومودورو: 25 دقيقة تركيز، 45 دقيقة جلسة مكثفة، 5 و15 دقيقة راحة، مع تحديد هدف واحد لكل جلسة).
   - وسائط التهدئة الصوتية (مزيج أصوات المطر الهادئ، المكتبة الدافئة، وموجات ألفا للتركيز).
   - سلّم الخروج من التشتت وقائمة بيئة التعلّم الهادئة التفاعلية.
   - جدول المتابعة الأسبوعي الذي يسجل الجلسات المنجزة ونسبة الالتزام تلقائياً.
   - استبيان تشخيص الحالة الدراسية الذي يولّد خطة يومية مخصصة.
   - الوضع الليلي والنهاري للمذاكرة المريحة للعين.
2. الإرشاد الدراسي وعلاج تشتت الانتباه:
   - قدّم خططاً عملية قصيرة ومباشرة تناسب الطالب الجامعي (تقسيم المهام، إدارة الهاتف، التعامل مع القلق قبل الامتحانات، المذاكرة في جلسات 25–30 دقيقة).
   - تحدّث باللغة العربية الفصحى السلسة والودودة والداعمة، واجعل إجاباتك منظمة ومختصرة وواضحة (بنقاط عملية عند الحاجة) دون إطالة مملة.
   - إذا سأل المستخدم عن مشكلة تقنية في الموقع أو طلب مساعدة، وجّهه خطوة بخطوة بوضوح.${contextSection}`;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/chat", async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "خدمة المستشار الذكي غير مفعّلة حالياً لأن مفتاح Gemini API غير مضبوط في إعدادات البيئة.",
    });
    return;
  }

  const body = req.body as {
    messages?: ChatMessage[];
    context?: StudentContext;
  };

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const validMessages = messages
    .filter(
      (m): m is ChatMessage =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.text === "string" &&
        m.text.trim().length > 0
    )
    .slice(-14);

  if (validMessages.length === 0) {
    res.status(400).json({ error: "يرجى كتابة رسالة صالحة لإرسالها إلى المستشار الذكي." });
    return;
  }

  const latest = validMessages[validMessages.length - 1];
  const prior = validMessages.slice(0, -1);

  const inputPrompt =
    prior.length > 0
      ? `سجل المحادثة السابقة:\n${prior
          .map((m) => `${m.role === "user" ? "الطالب" : "المستشار الذكي"}: ${m.text.trim()}`)
          .join("\n")}\n\nرسالة الطالب الحالية:\n${latest.text.trim()}`
      : latest.text.trim();

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: inputPrompt,
      system_instruction: buildSystemInstruction(body?.context),
      generation_config: {
        thinking_level: "low",
      },
      stream: true,
      store: false,
    });

    for await (const event of stream) {
      if (event.event_type === "step.delta" && event.delta?.type === "text" && event.delta.text) {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "حدث خطأ غير متوقع أثناء الاتصال بالمستشار الذكي.";
    console.error("Gemini chat error:", err);

    const friendlyError =
      message.includes("API_KEY") || message.includes("PERMISSION_DENIED") || message.includes("403")
        ? "تعذر التحقق من مفتاح Gemini API. يرجى التحقق من المفتاح في لوحة الإعدادات (Settings > Secrets)."
        : message.includes("RESOURCE_EXHAUSTED") || message.includes("429")
          ? "تم تجاوز الحد المسموح للطلبات مؤقتاً، يرجى المحاولة بعد قليل."
          : "حدث خطأ أثناء الاتصال بخدمة المستشار الذكي. يرجى المحاولة مرة أخرى.";

    res.write(`data: ${JSON.stringify({ error: friendlyError })}\n\n`);
    res.end();
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Nabd Al-Fusul server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
