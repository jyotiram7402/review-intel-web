import { FUSION } from "./config";
import { jaccardSimilarity } from "./text";
import type { ConsistencyReport } from "./types";
import { mean, ramp, round } from "./utils";

export function assessConsistency(
  text: string,
  transcript: string | null,
  imageDefect: number | null,
  polarity: number,
): ConsistencyReport {
  let textAudio: number | null = null;
  if (transcript) {
    const [low, high] = FUSION.textAudioRange;
    textAudio = text ? round(0.3 + 0.7 * ramp(jaccardSimilarity(text, transcript), low, high)) : 1;
  }
  let textImage: number | null = null;
  if (imageDefect !== null) {
    const negative = polarity < -0.15;
    textImage = round(negative ? 0.5 + 0.5 * imageDefect : 1 - 0.6 * imageDefect);
  }
  const available = [textAudio, textImage].filter((value): value is number => value !== null);
  const score = available.length ? round(mean(available)) : 1;
  return { textAudio, textImage, score, consistent: score >= FUSION.consistencyThreshold };
}
