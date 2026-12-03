import { CORRECTIVE_MEASURES, ESCALATION_MEASURES } from "./catalog";
import type { PriorityLevel } from "./types";
import { unique } from "./utils";

const MEASURES: Record<string, readonly string[]> = CORRECTIVE_MEASURES;

export function recommendMeasures(
  aspect: string,
  priority: PriorityLevel,
  critical: boolean,
): string[] {
  const actions: string[] = [];
  const escalation = ESCALATION_MEASURES[priority];
  if (escalation) {
    actions.push(escalation);
  }
  actions.push(...(MEASURES[aspect] ?? MEASURES.general));
  if (critical) {
    actions.push(...MEASURES.safety);
  }
  return unique(actions);
}
