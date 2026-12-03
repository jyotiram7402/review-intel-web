import type { ReviewInput } from "@/engine/types";

import { parseCsv } from "./csv";

const KEYS = {
  reviewId: ["reviewId", "review_id", "id"],
  productId: ["productId", "product_id", "product"],
  text: ["text", "review", "content", "body"],
  rating: ["rating", "stars", "score"],
  reviewerId: ["reviewerId", "reviewer_id", "user_id", "reviewer"],
  transcript: ["transcript", "audio_transcript", "voice"],
  imageDefect: ["imageDefect", "image_defect", "defect_probability"],
  imageFinding: ["imageFinding", "image_finding"],
} as const;

function pick(record: Record<string, unknown>, names: readonly string[]): unknown {
  for (const name of names) {
    const value = record[name];
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }
  return undefined;
}

function asString(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  const text = String(value).trim();
  return text.length ? text : null;
}

function asNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function normalizeReview(record: Record<string, unknown>, index: number): ReviewInput | null {
  const text = asString(pick(record, KEYS.text));
  const transcript = asString(pick(record, KEYS.transcript));
  const imageDefect = asNumber(pick(record, KEYS.imageDefect));
  if (!text && !transcript && imageDefect === null) {
    return null;
  }
  const rating = asNumber(pick(record, KEYS.rating));
  return {
    reviewId: asString(pick(record, KEYS.reviewId)) ?? `R${String(index + 1).padStart(3, "0")}`,
    productId: asString(pick(record, KEYS.productId)) ?? "general",
    text,
    rating: rating === null ? null : Math.min(5, Math.max(1, rating)),
    reviewerId: asString(pick(record, KEYS.reviewerId)),
    transcript,
    imageDefect: imageDefect === null ? null : Math.min(1, Math.max(0, imageDefect)),
    imageFinding: asString(pick(record, KEYS.imageFinding)),
  };
}

export function normalizeReviews(records: unknown): ReviewInput[] {
  if (!Array.isArray(records)) {
    return [];
  }
  return records.flatMap((record, index) => {
    if (!record || typeof record !== "object") {
      return [];
    }
    const review = normalizeReview(record as Record<string, unknown>, index);
    return review ? [review] : [];
  });
}

export function parseReviewText(text: string): ReviewInput[] {
  const trimmed = text.trim();
  if (!trimmed) {
    return [];
  }
  const lines = trimmed
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length > 1 && lines.every((line) => line.startsWith("{") && line.endsWith("}"))) {
    return normalizeReviews(lines.map((line): unknown => JSON.parse(line)));
  }
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed: unknown = JSON.parse(trimmed);
    const records = Array.isArray(parsed)
      ? parsed
      : ((parsed as { reviews?: unknown }).reviews ?? [parsed]);
    return normalizeReviews(records);
  }
  if (trimmed.includes(",") && /^[^\n]*\b(text|review|content|body)\b/i.test(lines[0])) {
    return normalizeReviews(parseCsv(trimmed));
  }
  return lines.map((line, index) => ({
      reviewId: `R${String(index + 1).padStart(3, "0")}`,
      productId: "general",
      text: line,
    }));
}

export const DATASET_COLUMNS = [
  "review_id",
  "product_id",
  "reviewer_id",
  "rating",
  "text",
  "audio_transcript",
  "image_defect",
  "image_finding",
] as const;

export function toDatasetRow(review: ReviewInput): Record<string, unknown> {
  return {
    review_id: review.reviewId,
    product_id: review.productId,
    reviewer_id: review.reviewerId ?? "",
    rating: review.rating ?? "",
    text: review.text ?? "",
    audio_transcript: review.transcript ?? "",
    image_defect: review.imageDefect ?? "",
    image_finding: review.imageFinding ?? "",
  };
}
