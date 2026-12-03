import { PROMOTIONAL_TERMS } from "./catalog";
import { AUTHENTICITY } from "./config";
import { bagOfWords, cosineSimilarity } from "./text";
import type { ConsistencyReport } from "./types";
import { clamp, ramp, round } from "./utils";

export interface AuthenticityContext {
  text: string;
  productId: string;
  reviewerId: string | null;
  rating: number | null;
  polarity: number;
  consistency: ConsistencyReport;
}

export const FAKE_SIGNALS = [
  "duplicate",
  "rating_mismatch",
  "promotional",
  "cross_modal",
  "reviewer_burst",
] as const;

export type FakeSignal = (typeof FAKE_SIGNALS)[number];

export type FakeSignals = Record<FakeSignal, number>;

const PROMO_TERMS = PROMOTIONAL_TERMS.map((term) => term.toLowerCase());

function duplicateScores(contexts: readonly AuthenticityContext[]): number[] {
  const scores = contexts.map(() => 0);
  const indices = contexts.flatMap((context, index) => (context.text.trim() ? [index] : []));
  if (indices.length < 2) {
    return scores;
  }
  const bags = indices.map((index) => bagOfWords(contexts[index].text));
  const threshold = AUTHENTICITY.duplicateSimilarity;
  for (let row = 0; row < indices.length; row += 1) {
    let best = -1;
    for (let column = 0; column < indices.length; column += 1) {
      if (row !== column) {
        best = Math.max(best, cosineSimilarity(bags[row], bags[column]));
      }
    }
    scores[indices[row]] = round(ramp(best, threshold - 0.1, threshold));
  }
  return scores;
}

function reviewerBurstScores(contexts: readonly AuthenticityContext[]): number[] {
  const counts = new Map<string, number>();
  for (const context of contexts) {
    if (context.reviewerId) {
      const key = `${context.reviewerId}::${context.productId}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return contexts.map((context) => {
    if (!context.reviewerId) {
      return 0;
    }
    const count = counts.get(`${context.reviewerId}::${context.productId}`) ?? 0;
    return round(ramp(count, 1, 4));
  });
}

function ratingMismatch(context: AuthenticityContext): number {
  if (context.rating === null || !context.text) {
    return 0;
  }
  const expected = (context.rating - 3) / 2;
  return round(ramp(Math.abs(expected - context.polarity), 0.8, 1.6));
}

function promotional(text: string): number {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return 0;
  }
  const lowered = text.toLowerCase();
  const hits = PROMO_TERMS.filter((term) => lowered.includes(term)).length;
  const shouting =
    words.filter((word) => word.length > 2 && word === word.toUpperCase() && /[A-Z]/.test(word))
      .length / words.length;
  const exclamations = (text.match(/!/g) ?? []).length / words.length;
  const score = 0.5 * hits + 0.5 * ramp(shouting, 0.1, 0.4) + 0.5 * ramp(exclamations, 0.1, 0.4);
  return round(clamp(score));
}

export function scoreFakeSignals(contexts: readonly AuthenticityContext[]): FakeSignals[] {
  const duplicates = duplicateScores(contexts);
  const bursts = reviewerBurstScores(contexts);
  return contexts.map((context, index) => ({
    duplicate: duplicates[index],
    rating_mismatch: ratingMismatch(context),
    promotional: promotional(context.text),
    cross_modal: round(clamp(1 - context.consistency.score)),
    reviewer_burst: bursts[index],
  }));
}

export function fakeProbability(signals: FakeSignals): number {
  let genuineLikelihood = 1;
  for (const name of FAKE_SIGNALS) {
    genuineLikelihood *= 1 - AUTHENTICITY.reliability[name] * clamp(signals[name]);
  }
  return clamp(1 - genuineLikelihood);
}
