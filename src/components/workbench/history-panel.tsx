"use client";

import { History } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Card, SectionTitle } from "@/components/ui";
import type { IntelligenceReport } from "@/engine/types";
import { formatDate } from "@/lib/format";

export interface RunSummary {
  id: string;
  created_at: string;
  label: string;
  source: string;
  total_reviews: number;
  genuine: number;
  fake: number;
  ai_generated: number;
  complaints: number;
}

interface RunsResponse {
  enabled: boolean;
  runs: RunSummary[];
}

export function HistoryPanel({
  refreshKey,
  onOpen,
}: {
  refreshKey: number;
  onOpen: (report: IntelligenceReport, label: string) => void;
}) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [runs, setRuns] = useState<RunSummary[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/runs", { cache: "no-store" });
      const payload = (await response.json()) as RunsResponse;
      setEnabled(payload.enabled);
      setRuns(payload.runs ?? []);
    } catch {
      setEnabled(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const open = async (run: RunSummary) => {
    setLoading(run.id);
    try {
      const response = await fetch(`/api/runs/${run.id}`, { cache: "no-store" });
      const payload = (await response.json()) as { run?: { report: IntelligenceReport } };
      if (payload.run) {
        onOpen(payload.run.report, run.label);
      }
    } finally {
      setLoading(null);
    }
  };

  if (enabled === null) {
    return null;
  }

  return (
    <Card>
      <SectionTitle
        title="Run history"
        description={
          enabled
            ? "Saved automatically after each analysis"
            : "Connect Supabase to keep a history of runs"
        }
      />
      {!enabled ? (
        <p className="text-xs text-slate-500">
          Set <code className="text-slate-300">SUPABASE_URL</code> and{" "}
          <code className="text-slate-300">SUPABASE_ANON_KEY</code>, then apply{" "}
          <code className="text-slate-300">supabase/schema.sql</code>.
        </p>
      ) : runs.length === 0 ? (
        <p className="text-xs text-slate-500">No runs saved yet.</p>
      ) : (
        <ul className="divide-y divide-white/5">
          {runs.map((run) => (
            <li key={run.id}>
              <button
                type="button"
                disabled={loading === run.id}
                onClick={() => void open(run)}
                className="flex w-full items-start gap-3 py-2.5 text-left hover:bg-white/5 disabled:opacity-50"
              >
                <History className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-slate-200">{run.label}</span>
                  <span className="block text-xs text-slate-500">
                    {formatDate(run.created_at)} · {run.total_reviews} reviews · {run.fake} fake ·{" "}
                    {run.ai_generated} AI · {run.complaints} issues
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
