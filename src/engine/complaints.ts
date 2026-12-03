import { CRITICAL_TERMS } from "./catalog";
import { PRIORITY } from "./config";
import { recommendMeasures } from "./recommendations";
import type { ComplaintIssue, PriorityLevel, ReviewAnalysis } from "./types";
import { clamp, compileTerms, mean, round, unique } from "./utils";

export const GENERAL_ASPECT = "general";

interface Grievance {
  reviewId: string;
  evidence: string;
  intensity: number;
  verified: boolean;
  criticalTerms: string[];
}

const CRITICAL_PATTERN = compileTerms(CRITICAL_TERMS, "gi");

function criticalTermsIn(text: string): string[] {
  if (!CRITICAL_PATTERN || !text) {
    return [];
  }
  const matches = Array.from(text.matchAll(CRITICAL_PATTERN), (match) => match[0].toLowerCase());
  return unique(matches).sort();
}

function isVerified(analysis: ReviewAnalysis): boolean {
  const visualProof =
    analysis.visual !== null &&
    analysis.visual.defectProbability >= PRIORITY.visualDefectThreshold;
  const voiceProof = analysis.consistency.textAudio !== null && analysis.consistency.consistent;
  return visualProof || voiceProof;
}

function grievance(
  reviewId: string,
  evidence: string,
  polarity: number,
  verified: boolean,
): Grievance {
  return {
    reviewId,
    evidence,
    intensity: clamp(Math.abs(polarity)),
    verified,
    criticalTerms: criticalTermsIn(evidence),
  };
}

function collect(analyses: readonly ReviewAnalysis[]): Map<string, Grievance[]> {
  const groups = new Map<string, Grievance[]>();
  const add = (key: string, item: Grievance) => {
    const bucket = groups.get(key);
    if (bucket) {
      bucket.push(item);
    } else {
      groups.set(key, [item]);
    }
  };
  for (const analysis of analyses) {
    const verified = isVerified(analysis);
    const negatives = analysis.aspects.filter((item) => item.sentiment === "negative");
    if (negatives.length) {
      for (const aspect of negatives) {
        add(
          `${analysis.productId}\u0000${aspect.aspect}`,
          grievance(analysis.reviewId, aspect.evidence, aspect.polarity, verified),
        );
      }
    } else if (analysis.sentiment.label === "negative") {
      const text = [analysis.text, analysis.transcript].filter(Boolean).join(" ");
      add(
        `${analysis.productId}\u0000${GENERAL_ASPECT}`,
        grievance(analysis.reviewId, text, analysis.sentiment.polarity, verified),
      );
    }
  }
  return groups;
}

function priorityFor(severity: number, hasCriticalTerms: boolean): PriorityLevel {
  if (severity >= PRIORITY.criticalThreshold) {
    return "critical";
  }
  if (severity >= PRIORITY.highThreshold || hasCriticalTerms) {
    return "high";
  }
  if (severity >= PRIORITY.mediumThreshold) {
    return "medium";
  }
  return "low";
}

function buildIssue(
  productId: string,
  aspect: string,
  grievances: Grievance[],
  complainingReviews: number,
  largestGroup: number,
): ComplaintIssue {
  const count = grievances.length;
  const relative = Math.log1p(count) / Math.log1p(largestGroup);
  const share = count / complainingReviews;
  const frequency = 0.5 * relative + 0.5 * share;
  const intensity = mean(grievances.map((item) => item.intensity));
  const terms = unique(grievances.flatMap((item) => item.criticalTerms)).sort();
  const criticalShare = grievances.filter((item) => item.criticalTerms.length).length / count;
  const critical = terms.length ? 0.5 + 0.5 * criticalShare : 0;
  const verified = grievances.filter((item) => item.verified).length;
  const severity = clamp(
    PRIORITY.frequencyWeight * frequency +
      PRIORITY.intensityWeight * intensity +
      PRIORITY.criticalWeight * critical +
      PRIORITY.verificationWeight * (verified / count),
  );
  const priority = priorityFor(severity, terms.length > 0);
  return {
    productId,
    aspect,
    grievanceCount: count,
    severityScore: round(severity),
    priority,
    intensity: round(intensity),
    verifiedCount: verified,
    criticalTerms: terms,
    sampleComplaints: unique(grievances.map((item) => item.evidence)).slice(0, PRIORITY.maxSamples),
    recommendedMeasures: recommendMeasures(aspect, priority, terms.length > 0),
    reviewIds: unique(grievances.map((item) => item.reviewId)),
  };
}

export function prioritizeComplaints(analyses: readonly ReviewAnalysis[]): ComplaintIssue[] {
  const groups = collect(analyses);
  if (groups.size === 0) {
    return [];
  }
  const allGrievances = Array.from(groups.values()).flat();
  const complainingReviews = new Set(allGrievances.map((item) => item.reviewId)).size;
  const largestGroup = Math.max(...Array.from(groups.values(), (items) => items.length));
  const issues = Array.from(groups.entries()).map(([key, items]) => {
    const [productId, aspect] = key.split("\u0000");
    return buildIssue(productId, aspect, items, complainingReviews, largestGroup);
  });
  return issues.sort(
    (first, second) =>
      second.severityScore - first.severityScore ||
      second.grievanceCount - first.grievanceCount,
  );
}
