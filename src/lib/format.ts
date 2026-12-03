import type { AuthenticityLabel, PriorityLevel, Sentiment } from "@/engine/types";

export function percent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function titleCase(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export const SENTIMENT_COLORS: Record<Sentiment, string> = {
  positive: "#34d399",
  neutral: "#94a3b8",
  negative: "#fb7185",
};

export const SENTIMENT_CLASSES: Record<Sentiment, string> = {
  positive: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  neutral: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
  negative: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
};

export const AUTHENTICITY_LABELS: Record<AuthenticityLabel, string> = {
  genuine: "Genuine",
  fake: "Fake",
  ai_generated: "AI-generated",
};

export const AUTHENTICITY_CLASSES: Record<AuthenticityLabel, string> = {
  genuine: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  fake: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  ai_generated: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
};

export const PRIORITY_CLASSES: Record<PriorityLevel, string> = {
  critical: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  high: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  medium: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  low: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
};

export const PRIORITY_ORDER: Record<PriorityLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function formatSignal(name: string): string {
  return titleCase(name.replace(/^(ai|fake)_/, ""));
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
