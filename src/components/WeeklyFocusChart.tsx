import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyFocusStat } from "../types/study";

interface WeeklyFocusChartProps {
  weeklyData: DailyFocusStat[];
  onLogTodayMinutes: (minutes: number) => void;
}

interface ChartPoint {
  dayKey: string;
  dayLabel: string;
  hours: number;
  minutes: number;
}

function CustomFocusTooltip({
  active,
  payload,
  dailyGoalHours,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  dailyGoalHours: number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  const reachedGoal = item.hours >= dailyGoalHours;

  return (
    <div
      dir="rtl"
      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-lg text-xs"
    >
      <div className="font-bold text-[var(--ink-primary)] mb-1">{item.dayLabel}</div>
      <div className="font-mono-nums text-[var(--ink-primary)]">
        ساعات التركيز: <strong>{item.hours}</strong> ساعة ({item.minutes} دقيقة)
      </div>
      <div
        className={`mt-1 font-semibold ${
          reachedGoal ? "text-[var(--accent-teal)]" : "text-[var(--accent-gold)]"
        }`}
      >
        {reachedGoal ? "تم تحقيق الهدف اليومي" : "قريب من الهدف اليومي"}
      </div>
    </div>
  );
}

export function WeeklyFocusChart({
  weeklyData,
  onLogTodayMinutes,
}: WeeklyFocusChartProps) {
  const [chartType, setChartType] = useState<"bar" | "area">("bar");
  const [dailyGoalHours, setDailyGoalHours] = useState<number>(2);

  const chartData: ChartPoint[] = weeklyData.map((d) => ({
    dayKey: d.dayKey,
    dayLabel: d.dayLabel,
    minutes: d.minutes,
    hours: Number((d.minutes / 60).toFixed(2)),
  }));

  const totalMinutes = chartData.reduce((sum, d) => sum + d.minutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const avgDailyHours = (totalMinutes / 60 / Math.max(1, chartData.length)).toFixed(1);
  const bestDay = chartData.reduce(
    (best, curr) => (curr.minutes > best.minutes ? curr : best),
    chartData[0] ?? { dayLabel: "—", hours: 0, minutes: 0, dayKey: "" }
  );
  const daysAtGoal = chartData.filter((d) => d.hours >= dailyGoalHours).length;

  const motivationalMessage =
    daysAtGoal >= 5
      ? "أداء استثنائي هذا الأسبوع! استمرارك يرسّخ عادة التركيز العميق."
      : daysAtGoal >= 3
        ? "تقدّم ممتاز! حققت هدفك اليومي في معظم أيام الأسبوع، أضف جلسة اليوم لتعزيز رصيدك."
        : "بداية جيدة! جلسة واحدة إضافية (25 دقيقة) يومياً تصنع فارقاً واضحاً في نهاية الأسبوع.";

  return (
    <div className="mb-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 md:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <h3 className="text-base md:text-lg font-bold text-[var(--ink-primary)]">
            توزيع ساعات التركيز خلال أيام الأسبوع
          </h3>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            {motivationalMessage}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="daily-goal-select"
            className="text-xs font-semibold text-[var(--ink-muted)] whitespace-nowrap"
          >
            الهدف اليومي:
          </label>
          <select
            id="daily-goal-select"
            value={dailyGoalHours}
            onChange={(e) => setDailyGoalHours(Number(e.target.value))}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
          >
            <option value={1.5}>1.5 ساعة</option>
            <option value={2}>2.0 ساعة</option>
            <option value={2.5}>2.5 ساعة</option>
            <option value={3}>3.0 ساعات</option>
          </select>

          <div className="inline-flex p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setChartType("bar")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartType === "bar"
                  ? "bg-[var(--bg-subtle)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              أعمدة
            </button>
            <button
              type="button"
              onClick={() => setChartType("area")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartType === "area"
                  ? "bg-[var(--bg-subtle)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              منحنى التقدّم
            </button>
          </div>

          <button
            type="button"
            onClick={() => onLogTodayMinutes(25)}
            className="px-3 py-1.5 rounded-lg bg-[var(--accent-teal)] text-white text-xs font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            +25 دقيقة لليوم
          </button>
        </div>
      </div>

      {/* Key Weekly Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-4">
        <div>
          <div className="text-xs text-[var(--ink-muted)]">إجمالي الأسبوع</div>
          <div className="font-mono-nums text-lg font-bold text-[var(--ink-primary)]">
            {totalHours} ساعة
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--ink-muted)]">المتوسط اليومي</div>
          <div className="font-mono-nums text-lg font-bold text-[var(--ink-primary)]">
            {avgDailyHours} ساعة
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--ink-muted)]">أفضل يوم تركيز</div>
          <div className="text-lg font-bold text-[var(--accent-gold)]">
            {bestDay.dayLabel}{" "}
            <span className="font-mono-nums text-sm font-semibold">({bestDay.hours} س)</span>
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--ink-muted)]">أيام تحقيق الهدف</div>
          <div className="font-mono-nums text-lg font-bold text-[var(--accent-teal)]">
            {daysAtGoal} / 7 أيام
          </div>
        </div>
      </div>

      {/* Recharts Container */}
      <div dir="ltr" className="w-full h-[270px] mt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart
              data={chartData}
              margin={{ top: 14, right: 16, left: 0, bottom: 6 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-hairline)"
                vertical={false}
              />
              <XAxis
                dataKey="dayLabel"
                tick={{ fill: "var(--ink-muted)", fontSize: 12 }}
                axisLine={{ stroke: "var(--border-hairline)" }}
                tickLine={false}
              />
              <YAxis
                unit=" س"
                tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                cursor={{ fill: "var(--bg-surface)", fillOpacity: 0.45 }}
                content={<CustomFocusTooltip dailyGoalHours={dailyGoalHours} />}
              />
              <ReferenceLine
                y={dailyGoalHours}
                stroke="var(--accent-teal)"
                strokeDasharray="5 5"
                strokeWidth={1.5}
              />
              <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.dayKey}
                    fill={
                      entry.hours >= dailyGoalHours
                        ? "var(--accent-teal)"
                        : "var(--accent-gold)"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <AreaChart
              data={chartData}
              margin={{ top: 14, right: 16, left: 0, bottom: 6 }}
            >
              <defs>
                <linearGradient id="focusHoursGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-gold)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--accent-gold)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-hairline)"
                vertical={false}
              />
              <XAxis
                dataKey="dayLabel"
                tick={{ fill: "var(--ink-muted)", fontSize: 12 }}
                axisLine={{ stroke: "var(--border-hairline)" }}
                tickLine={false}
              />
              <YAxis
                unit=" س"
                tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                content={<CustomFocusTooltip dailyGoalHours={dailyGoalHours} />}
              />
              <ReferenceLine
                y={dailyGoalHours}
                stroke="var(--accent-teal)"
                strokeDasharray="5 5"
                strokeWidth={1.5}
              />
              <Area
                type="monotone"
                dataKey="hours"
                stroke="var(--accent-gold)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#focusHoursGradient)"
                activeDot={{ r: 5, fill: "var(--accent-teal)" }}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-[var(--ink-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-teal)] inline-block" />
          <span>تحقيق الهدف اليومي ({dailyGoalHours} ساعة فأكثر)</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-gold)] inline-block" />
          <span>أيام دون الهدف (فرصة للزيادة)</span>
        </span>
      </div>
    </div>
  );
}
