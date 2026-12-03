export function clamp(value: number, low = 0, high = 1): number {
  return Math.max(low, Math.min(high, value));
}

export function ramp(value: number, low: number, high: number): number {
  if (high <= low) {
    return value >= high ? 1 : 0;
  }
  return clamp((value - low) / (high - low));
}

export function round(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function mean(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }
  return values.reduce((total, value) => total + value, 0) / values.length;
}

export function std(values: number[]): number {
  const average = mean(values);
  return Math.sqrt(mean(values.map((value) => (value - average) ** 2)));
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function compileTerms(terms: readonly string[], flags = "i"): RegExp | null {
  const cleaned = unique(terms.map((term) => term.trim()).filter(Boolean)).sort(
    (first, second) => second.length - first.length,
  );
  if (cleaned.length === 0) {
    return null;
  }
  return new RegExp(`\\b(?:${cleaned.map(escapeRegExp).join("|")})\\b`, flags);
}

export function unique<T>(items: readonly T[]): T[] {
  return Array.from(new Set(items));
}

export function groupBy<T>(items: readonly T[], key: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const name = key(item);
    const bucket = groups.get(name);
    if (bucket) {
      bucket.push(item);
    } else {
      groups.set(name, [item]);
    }
  }
  return groups;
}

export function countBy<T>(items: readonly T[], key: (item: T) => string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const name = key(item);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return counts;
}

export function hashText(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
