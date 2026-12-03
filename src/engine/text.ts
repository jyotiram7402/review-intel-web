const HTML_TAG = /<[^>]+>/g;
const URL_PATTERN = /https?:\/\/\S+|www\.\S+/g;
const EMAIL = /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g;
const REPEATED_CHAR = /(.)\1{3,}/g;
const WHITESPACE = /\s+/g;
const SPACE_BEFORE_PUNCTUATION = /\s+([.,!?;:])/g;
const SENTENCE_BOUNDARY = /(?<=[.!?])\s+/;
const TOKEN = /[a-z0-9']+/g;

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

function decodeEntities(text: string): string {
  return text.replace(/&(?:amp|lt|gt|quot|#39|apos|nbsp);/g, (entity) => ENTITIES[entity] ?? entity);
}

export function cleanText(text?: string | null): string {
  if (!text) {
    return "";
  }
  return decodeEntities(text)
    .normalize("NFKC")
    .replace(HTML_TAG, " ")
    .replace(URL_PATTERN, " ")
    .replace(EMAIL, " ")
    .replace(REPEATED_CHAR, "$1$1")
    .replace(WHITESPACE, " ")
    .replace(SPACE_BEFORE_PUNCTUATION, "$1")
    .trim();
}

export function splitSentences(text: string): string[] {
  return text
    .split(SENTENCE_BOUNDARY)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function tokenize(text: string): string[] {
  return text.toLowerCase().match(TOKEN) ?? [];
}

export function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function bagOfWords(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokenize(text)) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

export function cosineSimilarity(first: Map<string, number>, second: Map<string, number>): number {
  let dot = 0;
  let firstNorm = 0;
  let secondNorm = 0;
  first.forEach((count, token) => {
    firstNorm += count * count;
    const other = second.get(token);
    if (other !== undefined) {
      dot += count * other;
    }
  });
  second.forEach((count) => {
    secondNorm += count * count;
  });
  const norm = Math.sqrt(firstNorm) * Math.sqrt(secondNorm);
  return norm === 0 ? 0 : dot / norm;
}

export function jaccardSimilarity(first: string, second: string): number {
  const left = new Set(tokenize(first));
  const right = new Set(tokenize(second));
  if (left.size === 0 && right.size === 0) {
    return 1;
  }
  let shared = 0;
  left.forEach((token) => {
    if (right.has(token)) {
      shared += 1;
    }
  });
  return shared / (left.size + right.size - shared);
}
