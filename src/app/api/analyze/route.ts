import { NextResponse } from "next/server";

import { getDataset, getProductReviews } from "@/data";
import { analyzeReviews } from "@/engine/pipeline";
import type { ReviewInput } from "@/engine/types";
import { normalizeReviews } from "@/lib/reviews";

export const dynamic = "force-dynamic";

const MAX_REVIEWS = 2000;

interface AnalyzePayload {
  source?: string;
  productId?: string;
  reviews?: unknown;
}

function datasetReviews(productId?: string | null): ReviewInput[] {
  return productId ? getProductReviews(productId) : getDataset();
}

function respond(reviews: ReviewInput[]): NextResponse {
  if (reviews.length === 0) {
    return NextResponse.json({ error: "No reviews to analyze" }, { status: 400 });
  }
  if (reviews.length > MAX_REVIEWS) {
    return NextResponse.json(
      { error: `At most ${MAX_REVIEWS} reviews per request` },
      { status: 413 },
    );
  }
  return NextResponse.json(analyzeReviews(reviews));
}

export async function GET(request: Request): Promise<NextResponse> {
  const productId = new URL(request.url).searchParams.get("productId");
  return respond(datasetReviews(productId));
}

export async function POST(request: Request): Promise<NextResponse> {
  let payload: AnalyzePayload;
  try {
    payload = ((await request.json()) ?? {}) as AnalyzePayload;
  } catch {
    return NextResponse.json({ error: "Request body must be JSON" }, { status: 400 });
  }
  if (payload.source === "dataset") {
    return respond(datasetReviews(payload.productId));
  }
  return respond(normalizeReviews(payload.reviews));
}
