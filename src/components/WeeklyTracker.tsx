import { useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { TRACK_LABELS } from "../data/studyContent";
import type { DailyFocusStat, TrackerRecord } from "../types/study";
import { WeeklyFocusChart } from "./WeeklyFocusChart";

interface WeeklyTrackerProps {
  records: TrackerRecord[];
  weeklyFocusData: DailyFocusStat[];
  onLogTodayMinutes: (minutes: number) => void;
  onAddRecord: (record: Omit<TrackerRecord, "id">) => void;
  onIncrementSession: (id: string) => void;
  onDeleteRecord: (id: string) => void;
}

export function WeeklyTracker({
  records,
  weeklyFocusData,
  onLogTodayMinutes,
  onAddRecord,
  onIncrementSession,
  onDeleteRecord,
}: WeeklyTrackerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "high">("all");
  const [newName, setNewName] = useState("");
  const [newSessions, setNewSessions] = useState(1);
  const [newCommitment, setNewCommitment] = useState(85);
  const [newTrack, setNewTrack] = useState(TRACK_LABELS.html);

  const filtered = records.filter((rec) => {
    const matchesSearch =
      rec.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      rec.track.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const matchesFilter = filterMode === "all" || rec.commitment >= 85;
    return matchesSearch && matchesFilter;
  });

  const avgSessions =
    filtered.length > 0
      ? Math.round(filtered.reduce((sum, r) => sum + r.sessions, 0) / filtered.length)
      : 0;
  const avgCommitment =
    filtered.length > 0
      ? Math.round(filtered.reduce((sum, r) => sum + r.commitment, 0) / filtered.length)
      : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddRecord({
      name: trimmed,
      sessions: Math.max(0, newSessions),
      commitment: Math.min(100, Math.max(0, newCommitment)),
      track: newTrack,
      isUser: true,
    });
    setNewName("");
    setNewSessions(1);
    setNewCommitment(85);
  };

  return (
    <section
      id="tracker-section"
      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
        <div>
          <p className="text-xs font-semibold text-[var(--accent-gold)] mb-1">
            رابعاً: جدول المتابعة الأسبوعي
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--ink-primary)]">
            سجل جلسات التركيز ونسبة الالتزام
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الطالب أو المسار..."
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] pr-9 pl-3 py-1.5 text-sm text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
            />
          </div>

          <div className="inline-flex p-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterMode === "all"
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              جميع الطلاب
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("high")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterMode === "high"
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              التزام 85%+
            </button>
          </div>
        </div>
      </div>

      <p className="text-sm text-[var(--ink-muted)] mt-4 mb-5">
        يتم تحديث سجلك تلقائياً عند إنهاء أي جلسة تركيز في استوديو المؤقت، كما يمكنك إضافة متابعتك الأسبوعية يدوياً هنا.
      </p>

      <WeeklyFocusChart
        weeklyData={weeklyFocusData}
        onLogTodayMinutes={onLogTodayMinutes}
      />

      {/* Add Entry Bar */}
      <form
        onSubmit={handleAdd}
        className="mb-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label htmlFor="tracker-name" className="block text-xs font-semibold text-[var(--ink-primary)] mb-1">
            اسم الطالب
          </label>
          <input
            id="tracker-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="أضف اسمك للمتابعة"
            required
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          />
        </div>
        <div>
          <label htmlFor="tracker-track" className="block text-xs font-semibold text-[var(--ink-primary)] mb-1">
            المسار التعليمي
          </label>
          <select
            id="tracker-track"
            value={newTrack}
            onChange={(e) => setNewTrack(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          >
            {Object.values(TRACK_LABELS).map((label) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tracker-sessions" className="block text-xs font-semibold text-[var(--ink-primary)] mb-1">
            جلسات منجزة
          </label>
          <input
            id="tracker-sessions"
            type="number"
            min={0}
            max={200}
            value={newSessions}
            onChange={(e) => setNewSessions(Number(e.target.value))}
            className="w-full font-mono-nums rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          />
        </div>
        <div>
          <label htmlFor="tracker-commitment" className="block text-xs font-semibold text-[var(--ink-primary)] mb-1">
            نسبة الالتزام (%)
          </label>
          <input
            id="tracker-commitment"
            type="number"
            min={0}
            max={100}
            value={newCommitment}
            onChange={(e) => setNewCommitment(Number(e.target.value))}
            className="w-full font-mono-nums rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة سجل</span>
        </button>
      </form>

      {/* Responsive Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)]">
        <table className="w-full text-right border-collapse text-sm">
          <thead>
            <tr className="bg-[var(--bg-subtle)] text-[var(--ink-primary)] border-b border-[var(--border-hairline)]">
              <th className="py-3 px-4 font-bold">م</th>
              <th className="py-3 px-4 font-bold">اسم الطالب</th>
              <th className="py-3 px-4 font-bold">المسار</th>
              <th className="py-3 px-4 font-bold">جلسات منجزة</th>
              <th className="py-3 px-4 font-bold">نسبة الالتزام</th>
              <th className="py-3 px-4 font-bold text-center">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[var(--ink-muted)]">
                  لا توجد نتائج مطابقة للبحث الحالي.
                </td>
              </tr>
            ) : (
              filtered.map((rec, index) => (
                <tr
                  key={rec.id}
                  className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <td className="py-3 px-4 font-mono-nums text-[var(--ink-muted)]">
                    {index + 1}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[var(--ink-primary)]">
                    {rec.name}
                    {rec.isUser && (
                      <span className="mr-2 text-xs font-normal text-[var(--accent-teal)]">
                        (سجلك)
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-[var(--ink-muted)]">{rec.track}</td>
                  <td className="py-3 px-4 font-mono-nums font-semibold text-[var(--ink-primary)]">
                    {rec.sessions}
                  </td>
                  <td className="py-3 px-4 font-mono-nums">
                    <span
                      className={`font-semibold ${
                        rec.commitment >= 85
                          ? "text-[var(--accent-teal)]"
                          : "text-[var(--accent-gold)]"
                      }`}
                    >
                      {rec.commitment}% {rec.commitment >= 85 ? "· منتظم" : "· متقدّم"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => onIncrementSession(rec.id)}
                        className="px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--accent-gold)] text-xs font-semibold text-[var(--ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        +1 جلسة
                      </button>
                      {rec.isUser && (
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          aria-label={`حذف سجل ${rec.name}`}
                          className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-[var(--bg-subtle)] font-bold text-[var(--ink-primary)]">
              <td className="py-3 px-4">المتوسط</td>
              <td className="py-3 px-4 tabular-nums">{filtered.length} طلاب</td>
              <td className="py-3 px-4 text-[var(--ink-muted)]">—</td>
              <td className="py-3 px-4 font-mono-nums">{avgSessions} جلسة</td>
              <td className="py-3 px-4 font-mono-nums text-[var(--accent-teal)]">
                {avgCommitment}%
              </td>
              <td className="py-3 px-4" />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
