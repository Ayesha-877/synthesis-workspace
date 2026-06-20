// Parses text containing [Source N] markers into segments
// Returns an array of { type: 'text'|'citation', content, sourceIndex }
export function parseCitations(text) {
  if (!text) return [];
  const regex = /\[Source (\d+)\]/g;
  const segments = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", content: text.slice(lastIndex, match.index) });
    }
    segments.push({ type: "citation", content: match[0], sourceIndex: parseInt(match[1], 10) });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ type: "text", content: text.slice(lastIndex) });
  }
  return segments;
}

// Splits draft text into "claims" (sentences/paragraphs) for evidence checking
export function splitIntoClaims(text) {
  if (!text) return [];
  // Split on sentence boundaries, keep citation markers attached
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z#])/);
  return sentences.filter(s => s.trim().length > 0).map((s, i) => ({
    id: `claim-${i}`,
    text: s.trim(),
    citedSources: extractSourceNumbers(s),
    hasNeedsSource: s.includes("[NEEDS SOURCE]"),
  }));
}

export function extractSourceNumbers(text) {
  const regex = /\[Source (\d+)\]/g;
  const nums = new Set();
  let match;
  while ((match = regex.exec(text)) !== null) {
    nums.add(parseInt(match[1], 10));
  }
  return Array.from(nums);
}

// Checks if a claim's text overlaps meaningfully with a source's content
// Simple heuristic: keyword overlap scoring (no AI call needed)
export function evidenceScore(claimText, sourceContent) {
  if (!sourceContent) return 0;
  const stopWords = new Set(["the","a","an","is","are","was","were","of","to","in","on","for","and","or","with","this","that","by","as","at","be","has","have","it","its","from"]);

  const claimWords = claimText.toLowerCase()
    .replace(/\[source \d+\]/g, "")
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopWords.has(w));

  const sourceLower = sourceContent.toLowerCase();
  if (claimWords.length === 0) return 0;

  let matches = 0;
  for (const word of claimWords) {
    if (sourceLower.includes(word)) matches++;
  }
  return matches / claimWords.length;
}
