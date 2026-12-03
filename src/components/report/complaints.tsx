"use client";

import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge, Card, Empty, Meter } from "@/components/ui";
import { ASPECT_LABELS } from "@/engine/catalog";
import type { ComplaintIssue } from "@/engine/types";
import { percent, PRIORITY_CLASSES, titleCase } from "@/lib/format";

import { productName } from "./advertisements";

const METER_TONES: Record<ComplaintIssue["priority"], string> = {
  critical: "text-rose-400",
  high: "text-amber-400",
  medium: "text-sky-400",
  low: "text-slate-400",
};

export function ComplaintCard({ issue, rank }: { issue: ComplaintIssue; rank: number }) {
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-sm font-semibold text-slate-300">
            {rank}
          </span>
          <div>
            <h3 className="text-base font-semibold text-white">
              {ASPECT_LABELS[issue.aspect] ?? titleCase(issue.aspect)}
              <span className="ml-2 text-sm font-normal text-slate-400">
                {productName(issue.productId)}
              </span>
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {issue.grievanceCount} grievance{issue.grievanceCount === 1 ? "" : "s"} ·{" "}
              {issue.verifiedCount} verified by photo or voice · intensity{" "}
              {percent(issue.intensity)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {issue.criticalTerms.length ? (
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          ) : null}
          <Badge className={PRIORITY_CLASSES[issue.priority]}>{titleCase(issue.priority)}</Badge>
        </div>
      </div>
      <div className={METER_TONES[issue.priority]}>
        <div className="mb-1 flex justify-between text-xs text-slate-400">
          <span>Severity</span>
          <span className="tabular-nums">{issue.severityScore.toFixed(2)}</span>
        </div>
        <Meter value={issue.severityScore} />
      </div>
      {issue.criticalTerms.length ? (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">Safety terms:</span>
          {issue.criticalTerms.map((term) => (
            <Badge key={term} className="bg-rose-500/10 text-rose-300 ring-rose-500/30">
              {term}
            </Badge>
          ))}
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
            <AlertTriangle className="h-3.5 w-3.5" /> What customers say
          </p>
          <ul className="space-y-1.5 text-sm italic text-slate-300">
            {issue.sampleComplaints.map((sample) => (
              <li key={sample}>&ldquo;{sample}&rdquo;</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> Recommended measures
          </p>
          <ul className="space-y-1.5 text-sm text-slate-200">
            {issue.recommendedMeasures.map((measure) => (
              <li key={measure} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                {measure}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        Reviews: <span className="font-mono">{issue.reviewIds.join(", ")}</span>
      </p>
    </Card>
  );
}

export function Complaints({ complaints }: { complaints: ComplaintIssue[] }) {
  const [product, setProduct] = useState("all");
  const products = useMemo(
    () => Array.from(new Set(complaints.map((issue) => issue.productId))).sort(),
    [complaints],
  );
  const visible = complaints.filter(
    (issue) => product === "all" || issue.productId === product,
  );
  if (complaints.length === 0) {
    return <Empty>No complaints found among genuine reviews.</Empty>;
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <select
          value={product}
          onChange={(event) => setProduct(event.target.value)}
          className="rounded-md border border-white/10 bg-slate-900 px-2 py-1.5 text-sm text-slate-200"
        >
          <option value="all">All products</option>
          {products.map((id) => (
            <option key={id} value={id}>
              {productName(id)}
            </option>
          ))}
        </select>
        <span className="text-xs text-slate-500">
          {visible.length} issue{visible.length === 1 ? "" : "s"} ranked by severity
        </span>
      </div>
      {visible.map((issue, index) => (
        <ComplaintCard key={`${issue.productId}-${issue.aspect}`} issue={issue} rank={index + 1} />
      ))}
    </div>
  );
}
