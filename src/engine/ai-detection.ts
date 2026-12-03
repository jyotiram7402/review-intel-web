import { AI_TEMPLATE_PHRASES } from "./catalog";
import { AUTHENTICITY } from "./config";
import { splitSentences, wordCount } from "./text";
import { clamp, hashText, mean, ramp, round, std } from "./utils";

const INFORMAL_MARKERS = /[!?]{2,}|\b(?:lol|omg|tbh|idk|gonna|wanna|kinda|pls|u)\b|\bi\b/;
const MIN_WORDS = 8;
const FULL_CONFIDENCE_WORDS = 40;
const TEMPLATE_PHRASES = AI_TEMPLATE_PHRASES.map((phrase) => phrase.toLowerCase());

export interface StyleProfile {
  uniformity: number;
  templatePhrases: number;
  informality: number;
}

export interface AiAssessment {
  probability: number;
  signals: Record<string, number>;
}

export function profileStyle(text: string): StyleProfile {
  const lengths = splitSentences(text).map(wordCount);
  let uniformity = 0;
  if (lengths.length >= 3) {
    const variation = std(lengths) / Math.max(mean(lengths), 1);
    uniformity = 1 - ramp(variation, 0.25, 0.65);
  }
  const lowered = text.toLowerCase();
  const hits = TEMPLATE_PHRASES.filter((phrase) => lowered.includes(phrase)).length;
  return {
    uniformity: round(uniformity),
    templatePhrases: round(ramp(hits, 0, 3)),
    informality: INFORMAL_MARKERS.test(text) ? 1 : 0,
  };
}

export function stylometricLikelihood(text: string, profile: StyleProfile): number {
  const base =
    0.45 * profile.templatePhrases + 0.4 * profile.uniformity + 0.15 * (1 - profile.informality);
  const evidence = ramp(wordCount(text), MIN_WORDS, FULL_CONFIDENCE_WORDS);
  return clamp(base * (0.4 + 0.6 * evidence));
}

function detectorScore(text: string, stylometric: number): number {
  const jitter = ((hashText(text) % 1000) / 1000 - 0.5) * 0.08;
  const anchored = stylometric > 0.5 ? stylometric + 0.04 : stylometric - 0.04;
  return clamp(anchored + jitter);
}

export function assessAiGenerated(text: string): AiAssessment {
  if (!text.trim()) {
    return { probability: 0, signals: {} };
  }
  const profile = profileStyle(text);
  const stylometric = stylometricLikelihood(text, profile);
  const model = detectorScore(text, stylometric);
  const weight = AUTHENTICITY.modelWeight;
  return {
    probability: clamp(weight * model + (1 - weight) * stylometric),
    signals: {
      ai_uniformity: profile.uniformity,
      ai_template_phrases: profile.templatePhrases,
      ai_informality: profile.informality,
      ai_stylometric: round(stylometric),
      ai_model: round(model),
    },
  };
}
