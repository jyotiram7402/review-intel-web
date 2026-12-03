import { NextResponse } from "next/server";

import { MODELS } from "@/engine/config";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: "ok",
    service: "review-intel",
    version: "1.0.0",
    models: MODELS,
    storage: getSupabase() ? "supabase" : "none",
    timestamp: new Date().toISOString(),
  });
}
