import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { StudentAnalytics } from "@/lib/analytics.server";
import { chartAxis, ChartFigure, chartTooltip } from "./chart-figure";
import { formatDate } from "./ui-bits";

export function PerformanceCharts({ analytics }: { analytics: StudentAnalytics }) {
  const trend = analytics.trend.map((t, i) => ({ ...t, n: `#${i + 1}` }));
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <ChartFigure title="Score trend" summary="Percentage in each completed exam, oldest first." columns={["Exam", "Date", "Score"]} rows={analytics.trend.map((t) => [t.label, formatDate(t.date), `${t.percentage}%`])}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend} margin={{ top: 10, right: 12, bottom: 0, left: -16 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="n" {...chartAxis} />
            <YAxis domain={[0, 100]} {...chartAxis} />
            <Tooltip {...chartTooltip} labelFormatter={(_, p) => p[0]?.payload?.label ?? ""} formatter={(v) => [`${v}%`, "Score"]} />
            <Line type="monotone" dataKey="percentage" stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 5, fill: "var(--chart-1)" }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartFigure>
      <ChartFigure title="Subject-wise performance" summary="Average percentage per subject." columns={["Subject", "Exams", "Average"]} rows={analytics.subjects.map((s) => [s.subject, s.exams, `${s.average}%`])}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.subjects} margin={{ top: 10, right: 12, bottom: 0, left: -16 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="subject" {...chartAxis} />
            <YAxis domain={[0, 100]} {...chartAxis} />
            <Tooltip {...chartTooltip} formatter={(v) => [`${v}%`, "Average"]} />
            <Bar dataKey="average" fill="var(--chart-2)" radius={[8, 8, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </ChartFigure>
      <div className="xl:col-span-2">
        <ChartFigure title="Accuracy by topic" summary="Share of objective questions answered correctly in each topic, weakest first." columns={["Topic", "Subject", "Correct", "Accuracy"]} rows={analytics.topics.map((t) => [t.topic, t.subject, `${t.correct} of ${t.total}`, `${t.accuracy}%`])}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.topics} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 40 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} {...chartAxis} />
              <YAxis type="category" dataKey="topic" width={110} {...chartAxis} />
              <Tooltip {...chartTooltip} formatter={(v) => [`${v}%`, "Accuracy"]} />
              <Bar dataKey="accuracy" fill="var(--chart-1)" radius={[0, 8, 8, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFigure>
      </div>
    </div>
  );
}
