import { ASPECT_LEXICON } from "./catalog";
import { ANALYSIS } from "./config";
import { scoreSentiment } from "./sentiment";
import type { AspectSentiment, Sentiment, SentimentScore } from "./types";
import { compileTerms, mean, round } from "./utils";

interface Observation {
  sentence: string;
  score: SentimentScore;
}

const PATTERNS = Object.entries(ASPECT_LEXICON).flatMap(([aspect, terms]) => {
  const pattern = compileTerms(terms);
  return pattern ? [{ aspect, pattern }] : [];
});

export function extractAspects(sentences: readonly string[]): Array<[string, string]> {
  const pairs: Array<[string, string]> = [];
  for (const sentence of sentences) {
    for (const { aspect, pattern } of PATTERNS) {
      if (pattern.test(sentence)) {
        pairs.push([aspect, sentence]);
      }
    }
  }
  return pairs;
}

function toSentiment(polarity: number, band: number): Sentiment {
  if (polarity > band) {
    return "positive";
  }
  if (polarity < -band) {
    return "negative";
  }
  return "neutral";
}

function aggregate(aspect: string, observations: Observation[]): AspectSentiment {
  const polarity = mean(observations.map((item) => item.score.polarity));
  const confidence = mean(observations.map((item) => item.score.confidence));
  const evidence = observations.reduce((best, item) =>
    Math.abs(item.score.polarity) > Math.abs(best.score.polarity) ? item : best,
  );
  return {
    aspect,
    sentiment: toSentiment(polarity, ANALYSIS.aspectNeutralBand),
    polarity: round(polarity),
    confidence: round(confidence),
    evidence: evidence.sentence,
  };
}

export function analyzeAspects(sentences: readonly string[]): AspectSentiment[] {
  const cache = new Map<string, SentimentScore>();
  const grouped = new Map<string, Observation[]>();
  for (const [aspect, sentence] of extractAspects(sentences)) {
    let score = cache.get(sentence);
    if (!score) {
      score = scoreSentiment(sentence);
      cache.set(sentence, score);
    }
    const bucket = grouped.get(aspect);
    if (bucket) {
      bucket.push({ sentence, score });
    } else {
      grouped.set(aspect, [{ sentence, score }]);
    }
  }
  return Array.from(grouped.entries()).map(([aspect, observations]) =>
    aggregate(aspect, observations),
  );
}
