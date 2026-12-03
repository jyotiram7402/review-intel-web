"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ASPECT_LABELS } from "@/engine/catalog";
import { SENTIMENTS, type Sentiment } from "@/engine/types";
import { SENTIMENT_COLORS, titleCase } from "@/lib/format";

const TOOLTIP_STYLE = {
  backgroundColor: "#0f172a",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 8,
  fontSize: 12,
};

export function SentimentDonut({ distribution }: { distribution: Record<Sentiment, number> }) {
  const data = SENTIMENTS.map((label) => ({
    name: titleCase(label),
    value: distribution[label] ?? 0,
    color: SENTIMENT_COLORS[label],
  }));
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="relative h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={92}
            paddingAngle={2}
            stroke="none"
          >
            {data.map((item) => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-6">
        <span className="text-2xl font-semibold text-white">{total}</span>
        <span className="text-xs text-slate-400">genuine</span>
      </div>
    </div>
  );
}

export function AspectBars({
  distribution,
}: {
  distribution: Record<string, Record<string, number>>;
}) {
  const data = Object.entries(distribution)
    .map(([aspect, counts]) => ({
      aspect: ASPECT_LABELS[aspect] ?? titleCase(aspect),
      positive: counts.positive ?? 0,
      neutral: counts.neutral ?? 0,
      negative: counts.negative ?? 0,
    }))
    .sort(
      (first, second) =>
        second.positive + second.neutral + second.negative -
        (first.positive + first.neutral + first.negative),
    );
  const height = Math.max(220, data.length * 30 + 40);
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke="rgba(255,255,255,0.06)" />
          <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 12 }} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="aspect"
            width={120}
            tick={{ fill: "#cbd5e1", fontSize: 12 }}
          />
          <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="positive" stackId="sentiment" fill={SENTIMENT_COLORS.positive} />
          <Bar dataKey="neutral" stackId="sentiment" fill={SENTIMENT_COLORS.neutral} />
          <Bar
            dataKey="negative"
            stackId="sentiment"
            fill={SENTIMENT_COLORS.negative}
            radius={[0, 4, 4, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
