import { BENEFIT_PHRASES } from "./catalog";
import { splitSentences, wordCount } from "./text";
import type { AdvertisementContent, ReviewAnalysis } from "./types";
import { countBy } from "./utils";

const MAX_HIGHLIGHTS = 4;
const MAX_TESTIMONIALS = 3;
const TESTIMONIAL_WORDS: readonly [number, number] = [4, 35];
const PHRASES: Record<string, string> = BENEFIT_PHRASES;

export function humanJoin(items: readonly string[]): string {
  if (items.length === 0) {
    return "";
  }
  if (items.length === 1) {
    return items[0];
  }
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function benefitPhrase(aspect: string): string {
  const fallback = aspect.replace(/_/g, " ");
  return PHRASES[aspect] ?? fallback.charAt(0).toUpperCase() + fallback.slice(1);
}

function content(analysis: ReviewAnalysis): string {
  return [analysis.text, analysis.transcript].filter(Boolean).join(" ");
}

function rankBenefits(supporters: readonly ReviewAnalysis[]): Array<[string, number]> {
  const mentions = supporters.flatMap((analysis) =>
    Array.from(
      new Set(
        analysis.aspects.filter((item) => item.sentiment === "positive").map((item) => item.aspect),
      ),
    ),
  );
  return Array.from(countBy(mentions, (aspect) => aspect).entries())
    .sort((first, second) => second[1] - first[1])
    .slice(0, MAX_HIGHLIGHTS);
}

function selectTestimonials(supporters: readonly ReviewAnalysis[]): string[] {
  const [low, high] = TESTIMONIAL_WORDS;
  const ranked = [...supporters].sort(
    (first, second) => second.sentiment.polarity - first.sentiment.polarity,
  );
  const selected: string[] = [];
  for (const analysis of ranked) {
    const evidence = analysis.aspects
      .filter((item) => item.sentiment === "positive")
      .map((item) => item.evidence);
    const candidates = evidence.length ? evidence : splitSentences(content(analysis)).slice(0, 1);
    for (const sentence of candidates) {
      const words = wordCount(sentence);
      if (words >= low && words <= high && !selected.includes(sentence)) {
        selected.push(sentence);
        break;
      }
    }
    if (selected.length === MAX_TESTIMONIALS) {
      break;
    }
  }
  return selected;
}

function headline(phrases: readonly string[]): string {
  return phrases.length ? `${phrases[0]}, Backed by Real Customers` : "Loved by Real Customers";
}

function tagline(supporters: readonly ReviewAnalysis[]): string {
  const ratings = supporters.flatMap((item) => (item.rating === null ? [] : [item.rating]));
  const count = supporters.length;
  const noun = count === 1 ? "reviewer" : "reviewers";
  if (ratings.length) {
    const average = ratings.reduce((total, value) => total + value, 0) / ratings.length;
    return `Rated ${average.toFixed(1)}/5 by ${count} verified ${noun}.`;
  }
  return `Trusted by ${count} verified ${noun}.`;
}

function body(phrases: readonly string[], testimonials: readonly string[]): string {
  const opening = phrases.length
    ? `Customers keep coming back for ${humanJoin(
        phrases.map((phrase) => phrase.charAt(0).toLowerCase() + phrase.slice(1)),
      )}.`
    : "Customers love the overall experience.";
  const quote = testimonials.length ? ` As one reviewer put it: "${testimonials[0]}"` : "";
  return `${opening}${quote} Experience the difference today.`;
}

export function generateAdvertisement(
  productId: string,
  analyses: readonly ReviewAnalysis[],
): AdvertisementContent | null {
  const supporters = analyses.filter((analysis) => analysis.sentiment.label === "positive");
  if (supporters.length === 0) {
    return null;
  }
  const benefits = rankBenefits(supporters);
  const phrases = benefits.map(([aspect]) => benefitPhrase(aspect));
  const testimonials = selectTestimonials(supporters);
  return {
    productId,
    headline: headline(phrases),
    tagline: tagline(supporters),
    body: body(phrases, testimonials),
    highlights: benefits.map(
      ([aspect, count]) =>
        `${benefitPhrase(aspect)} - praised by ${count} customer${count > 1 ? "s" : ""}`,
    ),
    testimonials,
    supportingReviews: supporters.length,
  };
}
