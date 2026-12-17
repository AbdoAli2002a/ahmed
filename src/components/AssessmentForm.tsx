import { useState } from "react";
import { CheckCircle2, MessageSquareText } from "lucide-react";
import { CAUSE_LABELS, TRACK_LABELS, YEAR_LABELS } from "../data/studyContent";
import type { AssessmentData } from "../types/study";

interface AssessmentFormProps {
  savedAssessment: AssessmentData | null;
  onSaveAssessment: (data: AssessmentData) => void;
  onAskAdvisorWithPlan: (prompt: string) => void;
}

export function AssessmentForm({
  savedAssessment,
  onSaveAssessment,
  onAskAdvisorWithPlan,
}: AssessmentFormProps) {
  const [studentName, setStudentName] = useState(savedAssessment?.studentName ?? "");
  const [phone, setPhone] = useState(savedAssessment?.phone ?? "");
  const [sessionPin, setSessionPin] = useState("");
  const [academicYear, setAcademicYear] = useState<AssessmentData["academicYear"]>(
    savedAssessment?.academicYear ?? "first"
  );
  const [causes, setCauses] = useState<AssessmentData["causes"]>(
    savedAssessment?.causes ?? ["phone"]
  );
  const [track, setTrack] = useState<AssessmentData["track"]>(
    savedAssessment?.track ?? "html"
  );
  const [sessionDate, setSessionDate] = useState(savedAssessment?.sessionDate ?? "");
  const [sessionTime, setSessionTime] = useState(savedAssessment?.sessionTime ?? "");
  const [nextReview, setNextReview] = useState(savedAssessment?.nextReview ?? "");
  const [notes, setNotes] = useState(savedAssessment?.notes ?? "");
  const [justSubmitted, setJustSubmitted] = useState(false);

  const toggleCause = (cause: AssessmentData["causes"][number]) => {
    setCauses((prev) =>
      prev.includes(cause) ? prev.filter((c) => c !== cause) : [...prev, cause]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: AssessmentData = {
      studentName: studentName.trim(),
      phone: phone.trim(),
      academicYear,
      causes,
      track,
      sessionDate,
      sessionTime,
      nextReview,
      notes: notes.trim(),
      submittedAt: new Date().toLocaleDateString("ar-EG"),
    };
    onSaveAssessment(payload);
    setJustSubmitted(true);
  };

  const buildPersonalizedRecommendations = (data: AssessmentData): string[] => {
    const recs: string[] = [];
    if (data.causes.includes("phone")) {
      recs.push("أبعد الهاتف عن مجال نظرك طوال جلسة 25 دقيقة، واستخدم مؤقت المنصة مع الصوت الهادئ.");
    }
    if (data.causes.includes("fatigue")) {
      recs.push("ابدأ بجلسة 25 دقيقة خفيفة بدلاً من 45 دقيقة، والتزم باستراحة 5 دقائق بعيداً عن الشاشة.");
    }
    if (data.causes.includes("plan")) {
      recs.push(`قسّم مسار «${TRACK_LABELS[data.track]}» إلى 3 أهداف يومية صغيرة واكتب الهدف الواحد قبل بدء المؤقت.`);
    }
    if (recs.length === 0) {
      recs.push(`حافظ على وتيرة ثابتة في مسار «${TRACK_LABELS[data.track]}» بمعدل جلستين يومياً.`);
    }
    return recs;
  };

  const activePlan = savedAssessment;

  return (
    <section
      id="assessment-section"
      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8"
    >
      <div className="pb-5 border-b border-[var(--border-hairline)] mb-6">
        <p className="text-xs font-semibold text-[var(--accent-gold)] mb-1">
          خامساً: التشخيص الشخصي
        </p>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--ink-primary)]">
          استبيان تشخيص الحالة الدراسية وإعداد خطة التركيز
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 md:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="student-name" className="block text-sm font-semibold text-[var(--ink-primary)] mb-1.5">
                اسم الطالب
              </label>
              <input
                id="student-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="اكتب اسمك هنا"
                required
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div>
              <label htmlFor="student-phone" className="block text-sm font-semibold text-[var(--ink-primary)] mb-1.5">
                رقم الهاتف (اختياري)
              </label>
              <input
                id="student-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="أدخل رقم الهاتف"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="student-pass" className="block text-sm font-semibold text-[var(--ink-primary)] mb-1.5">
                رمز متابعة خاص للجلسة
              </label>
              <input
                id="student-pass"
                type="password"
                value={sessionPin}
                onChange={(e) => setSessionPin(e.target.value)}
                placeholder="أدخل رمزاً سرياً للجلسة"
                required
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div>
              <label htmlFor="track-select" className="block text-sm font-semibold text-[var(--ink-primary)] mb-1.5">
                المسار التعليمي المفضّل
              </label>
              <select
                id="track-select"
                value={track}
                onChange={(e) => setTrack(e.target.value as AssessmentData["track"])}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)]"
              >
                <optgroup label="تكنولوجيا التعليم والبرمجة">
                  <option value="html">أساسيات HTML</option>
                  <option value="css">تنسيق CSS</option>
                  <option value="js">البرمجة التفاعلية JS</option>
                </optgroup>
                <optgroup label="تطوير التطبيقات">
                  <option value="dart">لغة Dart</option>
                  <option value="flutter">إطار Flutter</option>
                </optgroup>
                <optgroup label="التقنيات المتقدمة">
                  <option value="ai">الذكاء الاصطناعي</option>
                </optgroup>
              </select>
            </div>
          </div>

          <fieldset className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <legend className="px-2 text-sm font-bold text-[var(--ink-primary)]">
              الفرقة الدراسية
            </legend>
            <div className="flex flex-wrap gap-4 mt-1">
              {(["first", "second", "third", "fourth"] as const).map((yr) => (
                <label key={yr} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="year"
                    value={yr}
                    checked={academicYear === yr}
                    onChange={() => setAcademicYear(yr)}
                    className="w-4 h-4 accent-[var(--accent-gold)]"
                  />
                  <span>{YEAR_LABELS[yr]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <legend className="px-2 text-sm font-bold text-[var(--ink-primary)]">
              أبرز أسباب التشتّت لديك (يمكن اختيار أكثر من سبب)
            </legend>
            <div className="flex flex-wrap gap-4 mt-1">
              {(["phone", "fatigue", "plan"] as const).map((c) => (
                <label key={c} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={causes.includes(c)}
                    onChange={() => toggleCause(c)}
                    className="w-4 h-4 accent-[var(--accent-gold)]"
                  />
                  <span>{CAUSE_LABELS[c]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="session-date" className="block text-xs font-semibold text-[var(--ink-primary)] mb-1">
                تاريخ الجلسة
              </label>
              <input
                id="session-date"
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>
            <div>
              <label htmlFor="session-time" className="block text-xs font-semibold text-[var(--ink-primary)] mb-1">
                وقت البداية
              </label>
              <input
                id="session-time"
                type="time"
                value={sessionTime}
                onChange={(e) => setSessionTime(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>
            <div>
              <label htmlFor="session-datetime" className="block text-xs font-semibold text-[var(--ink-primary)] mb-1">
                موعد المراجعة القادمة
              </label>
              <input
                id="session-datetime"
                type="datetime-local"
                value={nextReview}
                onChange={(e) => setNextReview(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="comment-box" className="block text-sm font-semibold text-[var(--ink-primary)] mb-1.5">
              ملاحظتك أو المشكلة التي تواجهك أثناء المذاكرة
            </label>
            <textarea
              id="comment-box"
              rows={4}
              minLength={5}
              maxLength={250}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="شاركنا ما يشتّت انتباهك وما الذي يساعدك على التركيز..."
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              توليد خطتي وحفظ التقييم
            </button>
            {justSubmitted && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-teal)]">
                <CheckCircle2 className="w-4 h-4" />
                تم حفظ التقييم وتحديث خطتك بنجاح
              </span>
            )}
          </div>
        </form>

        {/* Personalized Diagnosis Plan Result */}
        <aside className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 md:p-6">
          <h3 className="font-display text-xl font-bold text-[var(--ink-primary)] mb-2">
            ملخص خطة التركيز المخصصة
          </h3>

          {!activePlan ? (
            <div className="text-sm text-[var(--ink-muted)] space-y-3 leading-relaxed">
              <p>
                املأ استبيان التشخيص المجاور ليقوم النظام بإعداد توصيات عملية مخصصة لحالتك ومسارك التعليمي فوراً.
              </p>
              <p>
                يمكنك بعد ذلك إرسال خطتك إلى <strong>المستشار الذكي (24/7)</strong> للحصول على جدول مذاكرة يومي مفصّل.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-xs text-[var(--ink-muted)]">
                <span>الطالب: {activePlan.studentName}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{YEAR_LABELS[activePlan.academicYear]}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{TRACK_LABELS[activePlan.track]}</span>
              </div>

              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <h4 className="text-sm font-bold text-[var(--accent-gold)] mb-2">
                  توصيات فورية لحالتك
                </h4>
                <ul className="space-y-2 text-sm text-[var(--ink-primary)] list-disc pr-4">
                  {buildPersonalizedRecommendations(activePlan).map((rec, i) => (
                    <li key={i} className="leading-relaxed">
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>

              {activePlan.notes && (
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-xs text-[var(--ink-muted)]">
                  <strong className="text-[var(--ink-primary)] block mb-1">ملاحظتك المسجلة:</strong>
                  {activePlan.notes}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  onAskAdvisorWithPlan(
                    `اسمي ${activePlan.studentName}، أدرس في ${YEAR_LABELS[activePlan.academicYear]} ومساري المفضل هو ${TRACK_LABELS[activePlan.track]}. أسباب التشتت لدي هي: ${
                      activePlan.causes.map((c) => CAUSE_LABELS[c]).join("، ") || "عامة"
                    }. ملاحظتي: "${activePlan.notes}". أعدّ لي خطة مذاكرة عملية لليوم.`
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent-teal)] text-white text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
              >
                <MessageSquareText className="w-4 h-4" />
                <span>ناقش خطتي مع المستشار الذكي (24/7)</span>
              </button>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
