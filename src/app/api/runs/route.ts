import { NextResponse } from "next/server";

import type { IntelligenceReport } from "@/engine/types";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const RUN_COLUMNS =
  "id, created_at, label, source, total_reviews, genuine, fake, ai_generated, complaints";

interface SavePayload {
  label?: string;
  source?: string;
  report?: IntelligenceReport;
}

export async function GET(): Promise<NextResponse> {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ enabled: false, runs: [] });
  }
  const { data, error } = await supabase
    .from("analysis_runs")
    .select(RUN_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) {
    return NextResponse.json({ enabled: true, runs: [], error: error.message }, { status: 500 });
  }
  return NextResponse.json({ enabled: true, runs: data ?? [] });
}

export async function POST(request: Request): Promise<NextResponse> {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Storage is not configured" }, { status: 503 });
  }
  let payload: SavePayload;
  try {
    payload = ((await request.json()) ?? {}) as SavePayload;
  } catch {
    return NextResponse.json({ error: "Request body must be JSON" }, { status: 400 });
  }
  const report = payload.report;
  if (
    !report ||
    !report.summary ||
    !Array.isArray(report.reviews) ||
    !Array.isArray(report.complaints)
  ) {
    return NextResponse.json({ error: "A report is required" }, { status: 400 });
  }
  const { data, error } = await supabase
    .from("analysis_runs")
    .insert({
      label: payload.label?.slice(0, 120) || "Analysis",
      source: payload.source?.slice(0, 40) || "workbench",
      total_reviews: report.summary.totalReviews,
      genuine: report.summary.genuine,
      fake: report.summary.fake,
      ai_generated: report.summary.aiGenerated,
      complaints: report.complaints.length,
      report,
    })
    .select(RUN_COLUMNS)
    .single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ run: data }, { status: 201 });
}
