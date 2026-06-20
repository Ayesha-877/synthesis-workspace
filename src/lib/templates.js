export const OUTPUT_TEMPLATES = {
  memo: {
    label: "Consulting Memo",
    description: "Internal memo format — situation, analysis, recommendation",
    promptModifier: `Format as a consulting memo with these sections:
- SITUATION (1 short paragraph framing the question)
- KEY FINDINGS (bullet points, each citing sources)
- ANALYSIS (2-3 short paragraphs)
- RECOMMENDATION (clear, actionable, 1 paragraph)
Use crisp, formal business English. No fluff or filler phrases.`,
  },
  market_entry: {
    label: "Market Entry Brief",
    description: "Market sizing, competitive landscape, entry strategy",
    promptModifier: `Format as a market entry brief with these sections:
- MARKET OVERVIEW (size, growth, key dynamics)
- COMPETITIVE LANDSCAPE (key players, positioning)
- OPPORTUNITIES & RISKS (bulleted, cite sources)
- ENTRY STRATEGY RECOMMENDATION
Use data-driven language. Quantify wherever sources provide numbers.`,
  },
  due_diligence: {
    label: "Due Diligence Note",
    description: "Risk-focused analysis for investment/M&A context",
    promptModifier: `Format as a due diligence note with these sections:
- EXECUTIVE SUMMARY (2-3 sentences)
- KEY RISK FACTORS (bulleted, severity-ranked, cite sources)
- FINANCIAL / OPERATIONAL OBSERVATIONS
- OPEN QUESTIONS REQUIRING FURTHER INVESTIGATION
Be conservative and skeptical in tone. Flag anything unverified clearly.`,
  },
  policy_brief: {
    label: "Policy Brief",
    description: "Issue framing, options analysis, recommendation for decision-makers",
    promptModifier: `Format as a policy brief with these sections:
- ISSUE SUMMARY
- BACKGROUND & CONTEXT (cite sources)
- POLICY OPTIONS (at least 2, with tradeoffs)
- RECOMMENDATION
Write for a non-specialist decision-maker audience. Avoid jargon, define any technical terms used.`,
  },
  pitch_outline: {
    label: "Pitch Deck Outline",
    description: "Slide-by-slide structure for a presentation",
    promptModifier: `Format as a slide-by-slide pitch deck outline:
- SLIDE 1: Title / Hook
- SLIDE 2: Problem
- SLIDE 3: Market Opportunity (cite sources for size/data)
- SLIDE 4: Solution / Approach
- SLIDE 5: Evidence / Validation (cite sources)
- SLIDE 6: Recommendation / Ask
For each slide, write 2-3 bullet points of content, not full paragraphs.`,
  },
  freeform: {
    label: "Freeform",
    description: "No template — AI writes naturally based on instruction",
    promptModifier: "",
  },
};

export function getTemplateModifier(templateKey) {
  return OUTPUT_TEMPLATES[templateKey]?.promptModifier || "";
}
