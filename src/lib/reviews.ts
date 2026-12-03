import type { ReviewInput } from "@/engine/types";

import { detectDelimiter, parseCsv, splitLine } from "./csv";

const COLUMNS = {
  reviewId: ["reviewid", "id", "reviewno"],
  productId: ["productid", "product", "productname", "item", "itemid", "asin", "sku"],
  text: [
    "text",
    "review",
    "reviewtext",
    "reviewbody",
    "reviewcontent",
    "content",
    "body",
    "comment",
    "comments",
    "feedback",
    "description",
    "message",
  ],
  rating: ["rating", "stars", "star", "starrating", "score", "overall"],
  reviewerId: [
    "reviewerid",
    "reviewer",
    "userid",
    "user",
    "username",
    "customerid",
    "customer",
    "author",
  ],
  transcript: ["transcript", "audiotranscript", "voicetranscript", "voice", "audio"],
  imageDefect: ["imagedefect", "defectprobability", "defect"],
  imageFinding: ["imagefinding", "finding"],
} as const;

const TEXT_HINTS = ["text", "review", "comment", "feedback"];
const TEXT_EXCLUSIONS = ["id", "title", "date", "time", "count", "url", "link"];
const KNOWN_COLUMNS = new Set<string>(Object.values(COLUMNS).flat());

type Fields = Map<string, unknown>;

export function normalizeKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function present(value: unknown): boolean {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

function toFields(record: Record<string, unknown>): Fields {
  const fields: Fields = new Map();
  for (const [name, value] of Object.entries(record)) {
    const key = normalizeKey(name);
    if (key && !fields.has(key)) {
      fields.set(key, value);
    }
  }
  return fields;
}

function pick(fields: Fields, aliases: readonly string[]): unknown {
  for (const alias of aliases) {
    const value = fields.get(alias);
    if (present(value)) {
      return value;
    }
  }
  return undefined;
}

function pickText(fields: Fields): unknown {
  const direct = pick(fields, COLUMNS.text);
  if (direct !== undefined) {
    return direct;
  }
  for (const [key, value] of Array.from(fields.entries())) {
    const hinted = TEXT_HINTS.some((hint) => key.includes(hint));
    const excluded = TEXT_EXCLUSIONS.some((word) => key.includes(word));
    if (hinted && !excluded && present(value)) {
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
  if (!present(value)) {
    return null;
  }
  const parsed = typeof value === "number" ? value : Number.parseFloat(String(value));
  return Number.isFinite(parsed) ? parsed : null;
}

function fallbackId(index: number): string {
  return `R${String(index + 1).padStart(3, "0")}`;
}

export function normalizeReview(record: Record<string, unknown>, index: number): ReviewInput | null {
  const fields = toFields(record);
  const text = asString(pickText(fields));
  const transcript = asString(pick(fields, COLUMNS.transcript));
  const imageDefect = asNumber(pick(fields, COLUMNS.imageDefect));
  if (!text && !transcript && imageDefect === null) {
    return null;
  }
  const rating = asNumber(pick(fields, COLUMNS.rating));
  return {
    reviewId: asString(pick(fields, COLUMNS.reviewId)) ?? fallbackId(index),
    productId: asString(pick(fields, COLUMNS.productId)) ?? "general",
    text,
    rating: rating === null ? null : Math.min(5, Math.max(1, rating)),
    reviewerId: asString(pick(fields, COLUMNS.reviewerId)),
    transcript,
    imageDefect: imageDefect === null ? null : Math.min(1, Math.max(0, imageDefect)),
    imageFinding: asString(pick(fields, COLUMNS.imageFinding)),
  };
}

export function normalizeReviews(records: unknown): ReviewInput[] {
  if (!Array.isArray(records)) {
    return [];
  }
  return records.flatMap((record, index) => {
    if (typeof record === "string") {
      const text = record.trim();
      return text ? [{ reviewId: fallbackId(index), productId: "general", text }] : [];
    }
    if (!record || typeof record !== "object") {
      return [];
    }
    const review = normalizeReview(record as Record<string, unknown>, index);
    return review ? [review] : [];
  });
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("The content is not valid JSON");
  }
}

function looksLikeHeader(cells: string[]): boolean {
  if (cells.length < 2) {
    return false;
  }
  const short = cells.every(
    (cell) => cell.length > 0 && cell.length <= 40 && !/[.!?]/.test(cell),
  );
  const known = cells.some((cell) => {
    const key = normalizeKey(cell);
    return KNOWN_COLUMNS.has(key) || TEXT_HINTS.some((hint) => key.includes(hint));
  });
  return short && known;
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
    return normalizeReviews(lines.map((line) => parseJson(line)));
  }
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed = parseJson(trimmed);
    const records = Array.isArray(parsed)
      ? parsed
      : ((parsed as { reviews?: unknown }).reviews ?? [parsed]);
    const reviews = normalizeReviews(records);
    if (!reviews.length) {
      throw new Error("No reviews with a text field were found in the JSON");
    }
    return reviews;
  }
  const delimiter = detectDelimiter(lines[0]);
  if (delimiter && lines.length > 1 && looksLikeHeader(splitLine(lines[0], delimiter))) {
    const records = parseCsv(trimmed, delimiter);
    const reviews = normalizeReviews(records);
    if (!reviews.length) {
      const columns = records.length ? Object.keys(records[0]).join(", ") : "none";
      throw new Error(`No review text column was found. Columns: ${columns}`);
    }
    return reviews;
  }
  return lines.map((line, index) => ({
    reviewId: fallbackId(index),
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
