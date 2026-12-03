import { generateAdvertisement } from "./advertisement";
import { analyzeAspects } from "./aspects";
import { analyzeAuthenticity } from "./authenticity";
import { prioritizeComplaints } from "./complaints";
import { assessConsistency } from "./consistency";
import type { AuthenticityContext } from "./fake-detection";
import { scoreSentiment } from "./sentiment";
import { cleanText, splitSentences } from "./text";
import {
  NEUTRAL_SCORE,
  SENTIMENTS,
  type IntelligenceReport,
  type ReportSummary,
  type ReviewAnalysis,
  type ReviewInput,
  type Sentiment,
} from "./types";
import { groupBy } from "./utils";
import { inspectVisual } from "./visual";

interface PreparedReview {
  source: ReviewInput;
  text: string;
  transcript: string | null;
  fullText: string;
  sentences: string[];
}

function prepare(review: ReviewInput): PreparedReview {
  const text = cleanText(review.text);
  const transcript = cleanText(review.transcript) || null;
  const fullText = [text, transcript].filter(Boolean).join(" ");
  return { source: review, text, transcript, fullText, sentences: splitSentences(fullText) };
}

function analyzeOne(prepared: PreparedReview): Omit<ReviewAnalysis, "authenticity"> {
  const sentiment = prepared.fullText ? scoreSentiment(prepared.fullText) : NEUTRAL_SCORE;
  const imageDefect = prepared.source.imageDefect ?? null;
  return {
    reviewId: prepared.source.reviewId,
    productId: prepared.source.productId,
    reviewerId: prepared.source.reviewerId ?? null,
    rating: prepared.source.rating ?? null,
    text: prepared.text,
    transcript: prepared.transcript,
    sentiment,
    aspects: analyzeAspects(prepared.sentences),
    consistency: assessConsistency(
      prepared.text,
      prepared.transcript,
      imageDefect,
      sentiment.polarity,
    ),
    visual: inspectVisual(prepared.source),
  };
}

export function buildSummary(analyses: readonly ReviewAnalysis[]): ReportSummary {
  const genuine = analyses.filter((item) => item.authenticity.label === "genuine");
  const sentimentDistribution = Object.fromEntries(
    SENTIMENTS.map((label) => [label, 0]),
  ) as Record<Sentiment, number>;
  const aspectDistribution: Record<string, Record<string, number>> = {};
  for (const analysis of genuine) {
    sentimentDistribution[analysis.sentiment.label] += 1;
    for (const aspect of analysis.aspects) {
      const bucket = aspectDistribution[aspect.aspect] ?? {};
      bucket[aspect.sentiment] = (bucket[aspect.sentiment] ?? 0) + 1;
      aspectDistribution[aspect.aspect] = bucket;
    }
  }
  const sortedAspects = Object.fromEntries(
    Object.entries(aspectDistribution).sort(([first], [second]) => first.localeCompare(second)),
  );
  return {
    totalReviews: analyses.length,
    genuine: genuine.length,
    fake: analyses.filter((item) => item.authenticity.label === "fake").length,
    aiGenerated: analyses.filter((item) => item.authenticity.label === "ai_generated").length,
    sentimentDistribution,
    aspectDistribution: sortedAspects,
  };
}

export function analyzeReviews(reviews: readonly ReviewInput[]): IntelligenceReport {
  const started = Date.now();
  const prepared = reviews.map(prepare);
  const partials = prepared.map(analyzeOne);
  const contexts: AuthenticityContext[] = partials.map((partial, index) => ({
    text: prepared[index].fullText,
    productId: partial.productId,
    reviewerId: partial.reviewerId,
    rating: partial.rating,
    polarity: partial.sentiment.polarity,
    consistency: partial.consistency,
  }));
  const verdicts = analyzeAuthenticity(contexts);
  const analyses: ReviewAnalysis[] = partials.map((partial, index) => ({
    ...partial,
    authenticity: verdicts[index],
  }));
  const genuine = analyses.filter((item) => item.authenticity.label === "genuine");
  const byProduct = groupBy(genuine, (item) => item.productId);
  const advertisements = Array.from(byProduct.keys())
    .sort()
    .flatMap((productId) => {
      const advertisement = generateAdvertisement(productId, byProduct.get(productId) ?? []);
      return advertisement ? [advertisement] : [];
    });
  return {
    summary: buildSummary(analyses),
    reviews: analyses,
    advertisements,
    complaints: prioritizeComplaints(genuine),
    elapsedMs: Math.max(1, Date.now() - started),
    generatedAt: new Date().toISOString(),
  };
}
