import { DEFECT_FINDINGS } from "./catalog";
import type { ReviewInput, VisualFindings } from "./types";
import { clamp, hashText, round } from "./utils";

export function inspectVisual(input: ReviewInput): VisualFindings | null {
  if (input.imageDefect === null || input.imageDefect === undefined) {
    return null;
  }
  const probability = clamp(input.imageDefect);
  const seed = hashText(`${input.reviewId}:${input.productId}`);
  const topFinding =
    input.imageFinding && DEFECT_FINDINGS.includes(input.imageFinding)
      ? input.imageFinding
      : DEFECT_FINDINGS[seed % DEFECT_FINDINGS.length];
  const scores: Record<string, number> = {};
  DEFECT_FINDINGS.forEach((finding, index) => {
    if (finding === topFinding) {
      scores[finding] = round(probability);
    } else {
      const factor = 0.15 + (((seed >>> (index * 3)) % 40) / 100);
      scores[finding] = round(clamp(probability * factor));
    }
  });
  return {
    defectProbability: round(probability),
    topFinding: probability >= 0.2 ? topFinding : null,
    scores,
  };
}
