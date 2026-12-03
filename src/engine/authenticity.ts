import { assessAiGenerated } from "./ai-detection";
import { AUTHENTICITY } from "./config";
import {
  fakeProbability,
  scoreFakeSignals,
  type AuthenticityContext,
} from "./fake-detection";
import type { AuthenticityLabel, AuthenticityResult } from "./types";
import { clamp, round } from "./utils";

function label(aiProbability: number, fake: number): AuthenticityLabel {
  if (aiProbability >= AUTHENTICITY.aiThreshold) {
    return "ai_generated";
  }
  if (fake >= AUTHENTICITY.fakeThreshold) {
    return "fake";
  }
  return "genuine";
}

export function analyzeAuthenticity(
  contexts: readonly AuthenticityContext[],
): AuthenticityResult[] {
  if (contexts.length === 0) {
    return [];
  }
  const fakeSignals = scoreFakeSignals(contexts);
  return contexts.map((context, index) => {
    const ai = assessAiGenerated(context.text);
    const signals = fakeSignals[index];
    const fake = fakeProbability(signals);
    const combined: Record<string, number> = { ...ai.signals };
    for (const [name, value] of Object.entries(signals)) {
      combined[`fake_${name}`] = value;
    }
    return {
      label: label(ai.probability, fake),
      aiProbability: round(clamp(ai.probability)),
      fakeProbability: round(clamp(fake)),
      signals: combined,
    };
  });
}
