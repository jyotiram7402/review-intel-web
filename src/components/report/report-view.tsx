"use client";

import { Download } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui";
import type { IntelligenceReport } from "@/engine/types";

import { Advertisements } from "./advertisements";
import { Complaints } from "./complaints";
import { ReviewsTable } from "./reviews-table";
import { SummaryPanel } from "./summary-panel";

const TABS = ["Summary", "Reviews", "Advertisements", "Complaints"] as const;

type Tab = (typeof TABS)[number];

function downloadReport(report: IntelligenceReport): void {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "review-intelligence-report.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ReportView({ report, title }: { report: IntelligenceReport; title: string }) {
  const [tab, setTab] = useState<Tab>("Summary");
  const counts: Record<Tab, number> = {
    Summary: report.summary.totalReviews,
    Reviews: report.reviews.length,
    Advertisements: report.advertisements.length,
    Complaints: report.complaints.length,
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="text-xs text-slate-500">
            Generated {new Date(report.generatedAt).toLocaleString()} · {report.elapsedMs} ms
          </p>
        </div>
        <Button variant="secondary" onClick={() => downloadReport(report)}>
          <Download className="h-4 w-4" /> Export JSON
        </Button>
      </div>
      <div className="flex gap-1 overflow-x-auto rounded-lg bg-white/5 p-1">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setTab(name)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition ${
              tab === name ? "bg-slate-800 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            {name}
            <span className="rounded-full bg-white/10 px-1.5 text-xs tabular-nums">
              {counts[name]}
            </span>
          </button>
        ))}
      </div>
      {tab === "Summary" ? <SummaryPanel report={report} /> : null}
      {tab === "Reviews" ? <ReviewsTable reviews={report.reviews} /> : null}
      {tab === "Advertisements" ? <Advertisements advertisements={report.advertisements} /> : null}
      {tab === "Complaints" ? <Complaints complaints={report.complaints} /> : null}
    </div>
  );
}
