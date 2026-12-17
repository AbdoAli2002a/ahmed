import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ListChecks,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Target,
  Trash2,
} from "lucide-react";
import { FOCUS_PRESETS } from "../data/studyContent";
import type { FocusPreset, SessionTask } from "../types/study";

interface FocusStudioProps {
  onSessionComplete: (minutes: number, goal: string) => void;
  completedCount: number;
}

const TASKS_STORAGE_KEY = "nabd_session_tasks_v2";

function playCompletionChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.6);
    });
  } catch {
    // Audio playback blocked or unavailable
  }
}

const DEFAULT_SUBTASKS: SessionTask[] = [
  { id: "t-1", title: "قراءة العناوين والأفكار الرئيسية للدرس", done: false, estimatedMinutes: 5 },
  { id: "t-2", title: "تلخيص المفاهيم الأساسية في 4 نقاط واضحة", done: false, estimatedMinutes: 10 },
  { id: "t-3", title: "حل 3 أسئلة أو تطبيق عملي للتثبيت", done: false, estimatedMinutes: 10 },
];

export function FocusStudio({ onSessionComplete, completedCount }: FocusStudioProps) {
  const [selectedPreset, setSelectedPreset] = useState<FocusPreset>(FOCUS_PRESETS[0]);
  const [secondsLeft, setSecondsLeft] = useState<number>(FOCUS_PRESETS[0].minutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionGoal, setSessionGoal] = useState<string>(
    "إنهاء ملخص الفصل الأول وفهم أهم نقاطه"
  );
  const [statusNotice, setStatusNotice] = useState<string>("");

  const [tasks, setTasks] = useState<SessionTask[]>(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SessionTask[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SUBTASKS;
  });

  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => tasks[0]?.id ?? null);
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskMinutes, setNewTaskMinutes] = useState<number>(10);
  const [isDistractionFree, setIsDistractionFree] = useState<boolean>(false);

  const onCompleteRef = useRef(onSessionComplete);
  onCompleteRef.current = onSessionComplete;

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // ignore storage errors
    }
  }, [tasks]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          playCompletionChime();
          if (selectedPreset.kind === "focus") {
            onCompleteRef.current(selectedPreset.minutes, sessionGoal);
            setStatusNotice(
              `أحسنت! أتممت جلسة «${selectedPreset.label}» وتم تسجيلها في جدول المتابعة.`
            );
          } else {
            setStatusNotice("انتهت الاستراحة! يمكنك الآن العودة لجلسة تركيز جديدة بنشاط.");
          }
          return selectedPreset.minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, selectedPreset, sessionGoal]);

  const handlePresetChange = (preset: FocusPreset) => {
    setIsRunning(false);
    setSelectedPreset(preset);
    setSecondsLeft(preset.minutes * 60);
    setStatusNotice("");
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(selectedPreset.minutes * 60);
    setStatusNotice("");
  };

  useEffect(() => {
    if (!isDistractionFree) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDistractionFree(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDistractionFree]);

  const toggleDistractionFree = async () => {
    const nextState = !isDistractionFree;
    setIsDistractionFree(nextState);
    try {
      if (nextState && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else if (!nextState && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback gracefully to the full-viewport overlay when browser fullscreen is restricted
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    const newId = `t-${Date.now()}`;
    setTasks((prev) => [
      ...prev,
      { id: newId, title: trimmed, done: false, estimatedMinutes: newTaskMinutes },
    ]);
    if (!activeTaskId) setActiveTaskId(newId);
    setNewTaskText("");
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      if (activeTaskId === id) {
        const nextPending = updated.find((t) => !t.done && t.id !== id);
        if (nextPending) setActiveTaskId(nextPending.id);
      }
      return updated;
    });
  };

  const removeTask = (id: string) => {
    setTasks((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (activeTaskId === id) {
        setActiveTaskId(remaining.find((t) => !t.done)?.id ?? remaining[0]?.id ?? null);
      }
      return remaining;
    });
  };

  const clearCompletedTasks = () => {
    setTasks((prev) => prev.filter((t) => !t.done));
  };

  const applyStarterTemplate = () => {
    const templated: SessionTask[] = [
      {
        id: `t-${Date.now()}-1`,
        title: "تهيئة المكتب وإبعاد الهاتف",
        done: false,
        estimatedMinutes: 2,
      },
      {
        id: `t-${Date.now()}-2`,
        title: "استيعاب الجزء الأول وتدوين الملاحظات",
        done: false,
        estimatedMinutes: 15,
      },
      {
        id: `t-${Date.now()}-3`,
        title: "اختبار ذاتي ومراجعة سريعة لما فُهم",
        done: false,
        estimatedMinutes: 8,
      },
    ];
    setTasks(templated);
    setActiveTaskId(templated[0].id);
  };

  const totalSeconds = selectedPreset.minutes * 60;
  const progress = (totalSeconds - secondsLeft) / totalSeconds;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const doneCount = tasks.filter((t) => t.done).length;
  const taskProgressPercent =
    tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;
  const totalPlannedMinutes = tasks.reduce(
    (sum, t) => sum + (t.done ? 0 : t.estimatedMinutes ?? 0),
    0
  );
  const activeTask = tasks.find((t) => t.id === activeTaskId && !t.done);

  return (
    <section
      id="focus-studio"
      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div>
          <p className="text-xs font-semibold text-[var(--accent-gold)] mb-1">
            استوديو التركيز العملي
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--ink-primary)]">
            مؤقت الجلسات المركّزة وقائمة المهام الفرعية
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-sm text-[var(--ink-muted)] tabular-nums">
            الجلسات المنجزة اليوم:{" "}
            <strong className="text-[var(--ink-primary)]">{completedCount}</strong>
          </div>
          <button
            type="button"
            onClick={toggleDistractionFree}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--accent-gold)] text-xs font-semibold text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
            <span>وضع ملء الشاشة</span>
          </button>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div
        className="mt-6 inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
        role="tablist"
        aria-label="أنماط المؤقت"
      >
        {FOCUS_PRESETS.map((preset) => {
          const active = selectedPreset.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handlePresetChange(preset)}
              className={`px-3.5 py-2 text-xs md:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm border border-[var(--border-hairline)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Timer Column */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-6">
          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="var(--border-hairline)"
                strokeWidth="10"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={
                  selectedPreset.kind === "focus"
                    ? "var(--accent-gold)"
                    : "var(--accent-teal)"
                }
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono-nums text-4xl font-semibold tracking-tight text-[var(--ink-primary)]">
                {mins}:{secs}
              </span>
              <span className="text-xs text-[var(--ink-muted)] mt-1">
                {isRunning
                  ? "الجلسة قيد التشغيل"
                  : selectedPreset.kind === "focus"
                    ? "جاهز للتركيز"
                    : "وقت راحة"}
              </span>
            </div>
          </div>

          {activeTask && selectedPreset.kind === "focus" && (
            <div className="mt-4 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-center">
              <span className="text-[11px] font-semibold text-[var(--accent-gold)] block">
                المهمة الفرعية الحالية
              </span>
              <span className="text-xs font-semibold text-[var(--ink-primary)] line-clamp-2">
                {activeTask.title}
              </span>
            </div>
          )}

          <p className="text-xs text-[var(--ink-muted)] text-center mt-3 max-w-xs">
            {selectedPreset.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setStatusNotice("");
                setIsRunning((prev) => !prev);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? "إيقاف مؤقت" : "بدء الجلسة"}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-canvas)] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة ضبط</span>
            </button>
            <button
              type="button"
              onClick={toggleDistractionFree}
              title="وضع ملء الشاشة الخالي من المشتتات"
              aria-label="تبديل وضع ملء الشاشة الخالي من المشتتات"
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isRunning
                  ? "border-[var(--accent-teal)] bg-[var(--bg-surface)] text-[var(--accent-teal)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-gold)]"
              }`}
            >
              <Maximize2 className="w-4 h-4" />
              <span>ملء الشاشة</span>
            </button>
          </div>

          {statusNotice && (
            <div
              role="status"
              className="mt-4 w-full rounded-lg border border-[var(--accent-teal)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--accent-teal)] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          )}
        </div>

        {/* Single Goal & Subtask To-Do List Column */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div>
            <label
              htmlFor="single-session-goal"
              className="block text-sm font-semibold text-[var(--ink-primary)] mb-2"
            >
              الهدف الرئيسي لهذه الجولة الدراسية
            </label>
            <input
              id="single-session-goal"
              type="text"
              value={sessionGoal}
              onChange={(e) => setSessionGoal(e.target.value)}
              placeholder="مثال: إنهاء الدرس الثاني في البرمجة دون فتح الهاتف"
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
            />
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-[var(--accent-gold)]" />
                <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                  قائمة المهام الفرعية السريعة (To-Do List)
                </h3>
              </div>

              <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)] tabular-nums">
                <span>
                  {doneCount} / {tasks.length} منجزة ({taskProgressPercent}%)
                </span>
                <span aria-hidden="true">·</span>
                <span>المتبقي: {totalPlannedMinutes} د</span>
              </div>
            </div>

            {/* Subtasks Progress Bar */}
            <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden mb-4">
              <div
                className="h-full bg-[var(--accent-teal)] transition-all duration-300"
                style={{ width: `${taskProgressPercent}%` }}
              />
            </div>

            {/* Add Subtask Form */}
            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2 mb-3">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="قسّم جولتك إلى مهمة صغيرة (مثال: مراجعة 5 صفحات)..."
                className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
              />
              <div className="flex items-center gap-2">
                <select
                  aria-label="الوقت المقدر للمهمة"
                  value={newTaskMinutes}
                  onChange={(e) => setNewTaskMinutes(Number(e.target.value))}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  <option value={5}>5 دقائق</option>
                  <option value={10}>10 دقائق</option>
                  <option value={15}>15 دقيقة</option>
                  <option value={20}>20 دقيقة</option>
                </select>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة مهمة</span>
                </button>
              </div>
            </form>

            {/* Quick List Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
              <button
                type="button"
                onClick={applyStarterTemplate}
                className="text-[var(--accent-gold)] hover:underline font-semibold cursor-pointer"
              >
                تقسيم تلقائي مقترح لجولة 25 دقيقة
              </button>
              {doneCount > 0 && (
                <button
                  type="button"
                  onClick={clearCompletedTasks}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] font-semibold cursor-pointer"
                >
                  إزالة المهام المكتملة ({doneCount})
                </button>
              )}
            </div>

            {tasks.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 text-center text-xs text-[var(--ink-muted)]">
                لا توجد مهام فرعية حالياً. أضف أول مهمة صغيرة لتقسيم جولتك الدراسية أو اختر التقسيم التلقائي.
              </div>
            ) : (
              <ul className="space-y-2">
                {tasks.map((task) => {
                  const isActive = activeTaskId === task.id && !task.done;
                  return (
                    <li
                      key={task.id}
                      className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 transition-colors ${
                        isActive
                          ? "border-[var(--accent-gold)] bg-[var(--bg-surface)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => toggleTask(task.id)}
                          className="w-4 h-4 accent-[var(--accent-gold)] cursor-pointer shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <span
                            className={`text-sm block truncate ${
                              task.done
                                ? "line-through text-[var(--ink-muted)]"
                                : "text-[var(--ink-primary)] font-medium"
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>
                      </label>

                      <div className="flex items-center gap-2 shrink-0">
                        {typeof task.estimatedMinutes === "number" && (
                          <span className="font-mono-nums text-xs text-[var(--ink-muted)]">
                            {task.estimatedMinutes} د
                          </span>
                        )}
                        {!task.done && (
                          <button
                            type="button"
                            onClick={() => setActiveTaskId(task.id)}
                            title="تعيين كمهمة نشطة في المؤقت"
                            aria-label={`تركيز على ${task.title}`}
                            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                              isActive
                                ? "text-[var(--accent-gold)] bg-[var(--bg-subtle)]"
                                : "text-[var(--ink-muted)] hover:text-[var(--accent-gold)]"
                            }`}
                          >
                            <Target className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeTask(task.id)}
                          aria-label={`حذف ${task.title}`}
                          className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Distraction-Free Fullscreen Overlay */}
      {isDistractionFree && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="وضع التركيز الخالي من المشتتات"
          className="fixed inset-0 z-50 bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col justify-between p-6 md:p-10 overflow-y-auto"
        >
          <div className="max-w-4xl w-full mx-auto flex items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-[var(--ink-muted)]">
              <span className="font-bold text-[var(--ink-primary)]">نبض الفصول</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{selectedPreset.label}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="tabular-nums">الجلسات اليوم: {completedCount}</span>
            </div>

            <button
              type="button"
              onClick={toggleDistractionFree}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-gold)] text-xs sm:text-sm font-semibold text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Minimize2 className="w-4 h-4 text-[var(--accent-gold)]" />
              <span>إنهاء ملء الشاشة</span>
            </button>
          </div>

          <div className="max-w-xl w-full mx-auto my-auto py-8 flex flex-col items-center text-center">
            <p className="text-xs font-semibold text-[var(--accent-gold)] mb-2">
              الهدف الرئيسي للجولة
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] mb-8 [text-wrap:balance]">
              {sessionGoal || "جلسة تركيز هادئة"}
            </h3>

            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="var(--border-hairline)"
                  strokeWidth="8"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke={
                    selectedPreset.kind === "focus"
                      ? "var(--accent-gold)"
                      : "var(--accent-teal)"
                  }
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-nums text-5xl sm:text-6xl font-semibold tracking-tight text-[var(--ink-primary)]">
                  {mins}:{secs}
                </span>
                <span className="text-xs sm:text-sm text-[var(--ink-muted)] mt-2">
                  {isRunning
                    ? "وضع التركيز العميق مفعل"
                    : selectedPreset.kind === "focus"
                      ? "متوقف مؤقتاً"
                      : "استراحة هادئة"}
                </span>
              </div>
            </div>

            {activeTask && (
              <div className="mt-6 w-full max-w-md rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 flex items-center justify-between gap-3 text-right">
                <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={activeTask.done}
                    onChange={() => toggleTask(activeTask.id)}
                    className="w-4 h-4 accent-[var(--accent-gold)] cursor-pointer shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-[var(--accent-gold)] block">
                      المهمة الفرعية الحالية
                    </span>
                    <span className="text-sm font-semibold text-[var(--ink-primary)] block truncate">
                      {activeTask.title}
                    </span>
                  </div>
                </label>
                {typeof activeTask.estimatedMinutes === "number" && (
                  <span className="font-mono-nums text-xs text-[var(--ink-muted)] shrink-0">
                    {activeTask.estimatedMinutes} د
                  </span>
                )}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStatusNotice("");
                  setIsRunning((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRunning ? "إيقاف مؤقت" : "استئناف الجلسة"}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة ضبط</span>
              </button>
            </div>

            {statusNotice && (
              <div
                role="status"
                className="mt-5 rounded-xl border border-[var(--accent-teal)] bg-[var(--bg-surface)] px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--accent-teal)] flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusNotice}</span>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-[var(--ink-muted)]">
            اضغط مفتاح Esc في أي وقت للعودة إلى صفحة المنصة الرئيسية.
          </p>
        </div>
      )}
    </section>
  );
}
