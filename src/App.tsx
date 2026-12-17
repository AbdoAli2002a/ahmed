import { useEffect, useState } from "react";
import { MessageCircle, Moon, Sun } from "lucide-react";
import { AmbientSoundMixer } from "./components/AmbientSoundMixer";
import { AssessmentForm } from "./components/AssessmentForm";
import { DiagnosisAndMethods } from "./components/DiagnosisAndMethods";
import { FocusStudio } from "./components/FocusStudio";
import { HeroStudyIllustration } from "./components/StudyIllustration";
import { SupportChatbot } from "./components/SupportChatbot";
import { WeeklyTracker } from "./components/WeeklyTracker";
import {
  INITIAL_TRACKER_RECORDS,
  INITIAL_WEEKLY_FOCUS_DATA,
  TRACK_LABELS,
} from "./data/studyContent";
import type { AssessmentData, DailyFocusStat, TrackerRecord } from "./types/study";

const TRACKER_STORAGE_KEY = "nabd_tracker_records_v1";
const WEEKLY_FOCUS_STORAGE_KEY = "nabd_weekly_focus_v1";
const ASSESSMENT_STORAGE_KEY = "nabd_assessment_v1";
const THEME_STORAGE_KEY = "nabd_theme_v1";
const COMPLETED_COUNT_KEY = "nabd_completed_sessions_v1";

const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === "dark";
    } catch {
      return false;
    }
  });

  const [records, setRecords] = useState<TrackerRecord[]>(() => {
    try {
      const saved = localStorage.getItem(TRACKER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TrackerRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((r) => r.id));
          const missingDefaults = INITIAL_TRACKER_RECORDS.filter(
            (def) => !existingIds.has(def.id)
          );
          return [...parsed, ...missingDefaults];
        }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_TRACKER_RECORDS;
  });

  const [assessment, setAssessment] = useState<AssessmentData | null>(() => {
    try {
      const saved = localStorage.getItem(ASSESSMENT_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as AssessmentData;
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const [completedSessions, setCompletedSessions] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_COUNT_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [weeklyFocusData, setWeeklyFocusData] = useState<DailyFocusStat[]>(() => {
    try {
      const saved = localStorage.getItem(WEEKLY_FOCUS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DailyFocusStat[];
        if (Array.isArray(parsed) && parsed.length === 7) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_WEEKLY_FOCUS_DATA;
  });

  const [chatOpen, setChatOpen] = useState(false);
  const [pendingChatPrompt, setPendingChatPrompt] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore storage errors
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_COUNT_KEY, String(completedSessions));
    } catch {
      // ignore storage errors
    }
  }, [completedSessions]);

  useEffect(() => {
    try {
      localStorage.setItem(WEEKLY_FOCUS_STORAGE_KEY, JSON.stringify(weeklyFocusData));
    } catch {
      // ignore storage errors
    }
  }, [weeklyFocusData]);

  const handleLogTodayMinutes = (minutes: number) => {
    const todayKey = WEEKDAY_KEYS[new Date().getDay()];
    setWeeklyFocusData((prev) =>
      prev.map((d) =>
        d.dayKey === todayKey ? { ...d, minutes: d.minutes + minutes } : d
      )
    );
  };

  const handleSessionComplete = (minutes: number, _goal: string) => {
    setCompletedSessions((prev) => prev + 1);
    handleLogTodayMinutes(minutes);
    const activeName = assessment?.studentName?.trim() || "طالب المنصة";
    const activeTrack = assessment ? TRACK_LABELS[assessment.track] : TRACK_LABELS.html;

    setRecords((prev) => {
      const existing = prev.find((r) => r.isUser && r.name === activeName);
      if (existing) {
        return prev.map((r) =>
          r.id === existing.id
            ? {
                ...r,
                sessions: r.sessions + 1,
                commitment: Math.min(100, r.commitment + 2),
              }
            : r
        );
      }
      return [
        {
          id: `user-${Date.now()}`,
          name: activeName,
          sessions: 1,
          commitment: 85,
          track: activeTrack,
          isUser: true,
        },
        ...prev,
      ];
    });
  };

  const handleAddRecord = (newRec: Omit<TrackerRecord, "id">) => {
    setRecords((prev) => [{ ...newRec, id: `rec-${Date.now()}` }, ...prev]);
  };

  const handleIncrementSession = (id: string) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              sessions: r.sessions + 1,
              commitment: Math.min(100, r.commitment + 1),
            }
          : r
      )
    );
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSaveAssessment = (data: AssessmentData) => {
    setAssessment(data);
    try {
      localStorage.setItem(ASSESSMENT_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  };

  const handleAskAdvisorWithPlan = (prompt: string) => {
    setPendingChatPrompt(prompt);
    setChatOpen(true);
  };

  return (
    <div id="top" className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Top Bar: 3-Zone Contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-2xl font-bold text-[var(--ink-primary)] whitespace-nowrap shrink-0"
          >
            نبض الفصول
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--ink-muted)]"
          >
            <a
              href="#focus-studio"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              مؤقت التركيز
            </a>
            <a
              href="#diagnosis-section"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              التشخيص
            </a>
            <a
              href="#media-section"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              الأصوات
            </a>
            <a
              href="#tracker-section"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              المتابعة
            </a>
            <a
              href="#assessment-section"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              الاستبيان
            </a>
          </nav>

          <div className="shrink-0">
            <a
              href="#focus-studio"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              ابدأ جلسة تركيز
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-10">
        {/* Hero Section */}
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold text-[var(--accent-gold)] mb-2">
                  منصة تفاعلية لاستعادة التركيز الأكاديمي
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--ink-primary)] leading-tight [text-wrap:balance]">
                  نبض الفصول: رحلة استعادة التركيز الدراسي
                </h1>
                <p className="mt-4 text-base text-[var(--ink-muted)] leading-relaxed max-w-2xl">
                  لماذا يتشتّت الطالب رغم رغبته الصادقة في التفوّق؟ هنا نُحوّل مشكلة التشتّت وتأجيل المذاكرة إلى خطة عملية هادئة، مدعومة بمؤقت جلسات ذكي، ومؤثرات صوتية مريحة، ومستشار دعم على مدار الساعة.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#focus-studio"
                  className="px-5 py-2.5 rounded-lg bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  افتح مؤقت المذاكرة
                </a>

                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--accent-gold)] text-sm font-semibold text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--accent-teal)]" />
                  <span>اسأل المستشار الذكي 24/7</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDarkMode((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-gold)] text-sm font-semibold text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {darkMode ? (
                    <>
                      <Sun className="w-4 h-4 text-[var(--accent-gold)]" />
                      <span>الوضع النهاري</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-[var(--accent-gold)]" />
                      <span>الوضع الليلي للمذاكرة</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroStudyIllustration />
            </div>
          </div>

          {/* Full-width Summary Strip */}
          <div className="mt-8 pt-6 border-t border-[var(--border-hairline)] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="font-mono-nums text-2xl font-bold text-[var(--ink-primary)]">
                25 دقيقة
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                جلسة التركيز القياسية المثبتة علمياً
              </div>
            </div>
            <div>
              <div className="font-mono-nums text-2xl font-bold text-[var(--ink-primary)]">
                3 مسارات
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                أصوات طبيعية مدمجة لعزل الضوضاء
              </div>
            </div>
            <div>
              <div className="font-mono-nums text-2xl font-bold text-[var(--accent-teal)]">
                24 / 7
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                خدمة عملاء ومستشار ذكي فوري
              </div>
            </div>
            <div>
              <div className="font-mono-nums text-2xl font-bold text-[var(--accent-gold)]">
                {completedSessions} جلسة
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                إنجازك المسجل عبر المؤقت التفاعلي
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Focus Studio */}
        <FocusStudio
          onSessionComplete={handleSessionComplete}
          completedCount={completedSessions}
        />

        {/* Diagnosis, Ladder, Environment & Guides */}
        <DiagnosisAndMethods />

        {/* Interactive Web Audio Ambient Mixer */}
        <AmbientSoundMixer />

        {/* Interactive Weekly Student Tracker */}
        <WeeklyTracker
          records={records}
          weeklyFocusData={weeklyFocusData}
          onLogTodayMinutes={handleLogTodayMinutes}
          onAddRecord={handleAddRecord}
          onIncrementSession={handleIncrementSession}
          onDeleteRecord={handleDeleteRecord}
        />

        {/* Diagnostic Assessment & Personalized Action Plan */}
        <AssessmentForm
          savedAssessment={assessment}
          onSaveAssessment={handleSaveAssessment}
          onAskAdvisorWithPlan={handleAskAdvisorWithPlan}
        />
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <p>
            منصة «نبض الفصول» التعليمية — تصميم متوازن بألوان مريحة للعين لدعم التركيز الأكاديمي.
          </p>
          <div className="flex items-center gap-5">
            <a href="#focus-studio" className="hover:text-[var(--ink-primary)]">
              مؤقت التركيز
            </a>
            <a href="#tracker-section" className="hover:text-[var(--ink-primary)]">
              جدول المتابعة
            </a>
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="font-semibold text-[var(--accent-gold)] hover:underline cursor-pointer"
            >
              تواصل مع خدمة العملاء 24/7
            </button>
          </div>
        </div>
      </footer>

      <SupportChatbot
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        pendingPrompt={pendingChatPrompt}
        onConsumePendingPrompt={() => setPendingChatPrompt(null)}
        assessment={assessment}
        completedSessions={completedSessions}
      />
    </div>
  );
}
