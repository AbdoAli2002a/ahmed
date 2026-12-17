import { useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import {
  CALM_ENVIRONMENT_ITEMS,
  FOCUS_GUIDE_MODULES,
  INTERVENTION_LADDER,
} from "../data/studyContent";

export function DiagnosisAndMethods() {
  const [checkedLadder, setCheckedLadder] = useState<string[]>(["step-1"]);
  const [checkedEnv, setCheckedEnv] = useState<string[]>(["env-1", "env-2"]);
  const [expandedStepId, setExpandedStepId] = useState<string | null>("step-1");
  const [activeGuideId, setActiveGuideId] = useState<string>(FOCUS_GUIDE_MODULES[0].id);

  const toggleLadder = (id: string) => {
    setCheckedLadder((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleEnv = (id: string) => {
    setCheckedEnv((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeGuide =
    FOCUS_GUIDE_MODULES.find((m) => m.id === activeGuideId) ?? FOCUS_GUIDE_MODULES[0];

  const totalPrepared = checkedLadder.length + checkedEnv.length;
  const totalItems = INTERVENTION_LADDER.length + CALM_ENVIRONMENT_ITEMS.length;
  const readinessPercent = Math.round((totalPrepared / totalItems) * 100);

  return (
    <div className="space-y-8">
      {/* 1. Diagnosis Section */}
      <section
        id="diagnosis-section"
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8"
      >
        <p className="text-xs font-semibold text-[var(--accent-gold)] mb-1">
          أولاً: تشخيص المشكلة
        </p>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--ink-primary)] mb-5">
          جوهر المشكلة التعليمية ولماذا يتشتّت الطالب؟
        </h2>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 md:p-6 mb-5">
          <p className="text-base md:text-lg leading-relaxed text-[var(--ink-primary)] font-medium">
            تشتّت الانتباه الدراسي لا يعني قلة الذكاء، بل ينتج غالباً عن تراكم المهام، وضجيج الإشعارات، وغياب خطة واضحة تبدأ بخطوة صغيرة قابلة للتنفيذ.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[var(--ink-muted)]">
          <p className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 leading-relaxed">
            عندما نُبسّط الفكرة ونربطها بهدف واضح، يتحوّل القلق إلى شغف حقيقي بالتعلّم —{" "}
            <strong className="text-[var(--ink-primary)] font-semibold">
              التركيز مهارة تُبنى بالتدريب
            </strong>{" "}
            وليس ضربة حظ في ليلة الامتحان.
          </p>
          <p className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 leading-relaxed">
            <del className="opacity-70">المذاكرة لساعات متواصلة بلا راحة</del> —{" "}
            <strong className="text-[var(--ink-primary)] font-semibold">
              الجلسات المركّزة القصيرة (25–30 دقيقة)
            </strong>{" "}
            أكثر فاعلية، ومع الممارسة تنتقل من التمهيد المبدئي إلى الإتقان المستمر.
          </p>
        </div>
      </section>

      {/* 2. Interactive Ladder & Environment Checklist */}
      <section
        id="methods-section"
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
          <div>
            <p className="text-xs font-semibold text-[var(--accent-gold)] mb-1">
              ثانياً: مستويات الحل التفاعلية
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--ink-primary)]">
              سلّم الخروج من التشتّت وتهيئة بيئة التعلّم
            </h2>
          </div>

          <div className="text-sm text-[var(--ink-muted)] tabular-nums">
            جاهزية جلستك اليوم:{" "}
            <strong className="text-[var(--accent-teal)]">{readinessPercent}%</strong>{" "}
            <span>
              ({totalPrepared} من {totalItems})
            </span>
          </div>
        </div>

        {/* Readiness Progress Bar */}
        <div className="mt-4 h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent-teal)] transition-all duration-300"
            style={{ width: `${readinessPercent}%` }}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ordered Priority Ladder */}
          <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5">
            <h3 className="text-base font-bold text-[var(--ink-primary)] mb-1">
              أولويات التدخّل (من الأهم 5 إلى 1)
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mb-4">
              حدّد الخطوات التي نفّذتها قبل بدء مذاكرتك، واضغط على أي خطوة لقراءة تفاصيلها.
            </p>

            <ol className="space-y-2.5">
              {INTERVENTION_LADDER.map((item) => {
                const isChecked = checkedLadder.includes(item.id);
                const isExpanded = expandedStepId === item.id;
                return (
                  <li
                    key={item.id}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleLadder(item.id)}
                        className="flex items-start gap-3 text-right flex-1 cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? "bg-[var(--accent-teal)] border-[var(--accent-teal)] text-white"
                              : "border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <span className="text-xs font-mono-nums text-[var(--accent-gold)] font-semibold ml-1.5">
                            {item.priority}.
                          </span>
                          <span
                            className={`text-sm font-semibold ${
                              isChecked
                                ? "line-through text-[var(--ink-muted)]"
                                : "text-[var(--ink-primary)]"
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedStepId(isExpanded ? null : item.id)}
                        aria-label="عرض أو إخفاء التفاصيل"
                        className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {isExpanded && (
                      <p className="mt-2 pr-8 text-xs text-[var(--ink-muted)] leading-relaxed">
                        {item.detail}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          </article>

          {/* Calm Learning Environment Checklist */}
          <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5">
            <h3 className="text-base font-bold text-[var(--ink-primary)] mb-1">
              عناصر بيئة التعلّم الهادئة
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mb-4">
              تحقّق من تهيئة مكانك الدراسي لتقليل المشتّتات البصرية والذهنية.
            </p>

            <ul className="space-y-2.5">
              {CALM_ENVIRONMENT_ITEMS.map((env) => {
                const isChecked = checkedEnv.includes(env.id);
                return (
                  <li
                    key={env.id}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggleEnv(env.id)}
                      className="w-full flex items-start gap-3 text-right cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isChecked
                            ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-white"
                            : "border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="flex-1">
                        <div
                          className={`text-sm font-semibold ${
                            isChecked
                              ? "text-[var(--ink-muted)] line-through"
                              : "text-[var(--ink-primary)]"
                          }`}
                        >
                          {env.title}
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] mt-1">{env.tip}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </article>
        </div>

        {/* Curated Study Protocols Tabs */}
        <div className="mt-8 pt-6 border-t border-[var(--border-hairline)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <h3 className="text-base font-bold text-[var(--ink-primary)]">
              دليل المهارات العملية للتغلب على التشتّت
            </h3>
            <div
              className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
              role="tablist"
              aria-label="أدلة المهارات العملية"
            >
              {FOCUS_GUIDE_MODULES.map((mod) => {
                const active = mod.id === activeGuide.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveGuideId(mod.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm border border-[var(--border-hairline)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {mod.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5">
            <h4 className="text-base font-bold text-[var(--accent-gold)] mb-1.5">
              {activeGuide.title}
            </h4>
            <p className="text-sm text-[var(--ink-muted)] mb-4">{activeGuide.summary}</p>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeGuide.steps.map((step, index) => (
                <li
                  key={index}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-sm text-[var(--ink-primary)] leading-relaxed"
                >
                  <span className="font-mono-nums text-xs font-bold text-[var(--accent-teal)] block mb-1">
                    خطوة 0{index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
