/**
 * Word counting utilities for the Generate Report reflection step.
 * A "word" is any whitespace-separated token; empty/whitespace-only
 * text counts as zero words.
 */

export const REFLECTION_WORD_LIMIT = 200;

export function countWords(text) {
  if (!text) return 0;
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function isOverWordLimit(text, limit = REFLECTION_WORD_LIMIT) {
  return countWords(text) > limit;
}
