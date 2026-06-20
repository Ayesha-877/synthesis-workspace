// Mock mode — lets you test the entire app UI/UX without any API key.
// Returns realistic canned responses after a short delay (simulates real API latency).

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function mockSynthesize(query, sources) {
  await delay(900);
  const n = Math.min(sources.length, 3);
  const refs = Array.from({ length: n }, (_, i) => `[Source ${i + 1}]`).join(" ");
  return `Based on your gathered sources, here's a synthesis:

The sources point to several converging themes relevant to "${query}". ${refs} The most consistent signal across documents relates to market dynamics and stated risk factors.

Key observations:
- The data suggests measurable growth trends worth highlighting in your draft ${refs}
- There are some gaps in evidence around long-term sustainability — flagged for further research
- Multiple sources corroborate the core finding, which strengthens confidence in this conclusion

[This is a mock response for testing the UI — connect a real API key to get live AI synthesis]`;
}

export async function mockDraft(instruction, sources) {
  await delay(1200);
  const n = Math.min(sources.length, 3);

  if (instruction.toLowerCase().includes("executive summary")) {
    return `## Executive Summary

This analysis examines the available evidence regarding the topic at hand. Based on ${sources.length} source${sources.length !== 1 ? "s" : ""} reviewed, several key patterns emerge [Source 1].

The market context shows notable activity, with multiple data points supporting continued relevance of this area [Source ${n}]. Strategic considerations point toward a focused approach rather than broad expansion [Source 1].

[NEEDS SOURCE] Further validation would strengthen the overall recommendation.

*[Mock response — connect a real API key for live AI drafting]*`;
  }

  if (instruction.toLowerCase().includes("risk")) {
    return `## Risks and Challenges

Several risk factors warrant attention based on the gathered sources:

1. **Market uncertainty** — conditions remain in flux according to available data [Source 1]
2. **Execution complexity** — implementation may require significant resources [Source ${n}]
3. **Competitive dynamics** — positioning relative to alternatives needs ongoing monitoring [NEEDS SOURCE]

*[Mock response — connect a real API key for live AI drafting]*`;
  }

  return `## ${instruction}

This section addresses the instruction based on your gathered research. The available sources provide a foundation for this analysis [Source 1]${n > 1 ? ` and corroborating context [Source ${n}]` : ""}.

Further detail would normally be generated here by the AI based on the specific content of your sources and professional context.

*[Mock response — connect a real API key for live AI drafting]*`;
}

export async function mockSummarize(title) {
  await delay(700);
  return `**Key findings for "${title}":**
- Document establishes baseline context for the research topic
- Contains data points that may support quantitative claims
- References related trends worth cross-checking against other sources
- Tone and framing suggest a [industry/policy/academic] perspective

**Bottom line for consulting use:** Useful as supporting evidence; cross-reference with additional sources for stronger claims.

*[Mock summary — connect a real API key for live AI analysis]*`;
}

export async function mockEvidenceCheck(draftText) {
  await delay(1000);
  if (draftText.includes("[NEEDS SOURCE]")) {
    return `ISSUE: ${draftText.split("[NEEDS SOURCE]")[0].split(".").slice(-2).join(".").trim()}.[NEEDS SOURCE] | Claim lacks a supporting citation`;
  }
  return "ALL_GOOD";
}

export async function mockPastSearch() {
  await delay(800);
  return `No directly relevant prior work found in mock mode.

*[This is a mock response — connect a real API key to search your actual past projects]*`;
}
