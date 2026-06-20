// ─── Multi-provider AI client ──────────────────────────────────────────────
// Supports Gemini (Google), OpenRouter, and "mock" mode (no key needed, for testing).
//   - Gemini keys: typically start with "AIza" or "AQ"
//   - OpenRouter keys: start with "sk-or-"
//   - "mock": use canned realistic responses, no network call

import { mockSynthesize, mockDraft, mockSummarize, mockEvidenceCheck, mockPastSearch } from "./mockAI";

function detectProvider(apiKey) {
  if (apiKey === "mock") return "mock";
  if (apiKey?.startsWith("sk-or-")) return "openrouter";
  return "gemini";
}

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "meta-llama/llama-3.1-8b-instruct:free";

async function callGemini(apiKey, systemPrompt, userMessage) {
  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userMessage }] }],
      generationConfig: { maxOutputTokens: 1000, temperature: 0.7 },
    }),
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function callOpenRouter(apiKey, systemPrompt, userMessage) {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
      "HTTP-Referer": "http://localhost:5173",
      "X-Title": "Synthesis Workspace",
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    }),
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message || JSON.stringify(data.error));
  return data.choices?.[0]?.message?.content || "";
}

async function callAI(apiKey, systemPrompt, userMessage) {
  const provider = detectProvider(apiKey);
  if (provider === "openrouter") return callOpenRouter(apiKey, systemPrompt, userMessage);
  return callGemini(apiKey, systemPrompt, userMessage);
}

// ─── Feature functions ──────────────────────────────────────────────────────

export async function synthesizeSources(query, sources, profile, apiKey) {
  if (apiKey === "mock") return mockSynthesize(query, sources);

  const sourceText = sources.map((s, i) =>
    `[Source ${i + 1}: ${s.title}]\n${s.content?.slice(0, 800) || s.summary}`
  ).join("\n\n---\n\n");

  const system = `You are a senior research analyst assistant embedded in a consulting research workspace.
${profile ? `Professional context: ${profile.role} at ${profile.firm}, focus: ${profile.focus}. Writing style: ${profile.style}.` : ""}
Synthesize research sources and help produce rigorous, well-cited consulting deliverables.
Always cite sources as [Source N]. Be concise, analytical, and direct.
Never make claims not supported by the provided sources. Flag gaps in evidence explicitly.`;

  const user = `Based on my gathered sources, answer this question:\n\n"${query}"\n\nSources:\n\n${sourceText}`;

  return callAI(apiKey, system, user);
}

export async function draftSection(instruction, sources, existingDraft, profile, apiKey, templateModifier) {
  if (apiKey === "mock") return mockDraft(instruction, sources);

  const sourceText = sources.map((s, i) =>
    `[Source ${i + 1}: ${s.title}]\n${s.content?.slice(0, 600) || s.summary}`
  ).join("\n\n---\n\n");

  const system = `You are a senior consulting writer. Produce clear, structured, evidence-backed writing.
${profile ? `Writing for: ${profile.role} at ${profile.firm}. Style: ${profile.style}. Focus: ${profile.focus}.` : ""}
Always cite sources inline as [Source N]. Use consulting memo style: clear headers, crisp sentences, no fluff.
Only assert things supported by the sources. Mark unsupported claims with [NEEDS SOURCE].
${templateModifier || ""}`;

  const user = `${existingDraft ? `Existing draft context:\n${existingDraft.slice(0, 400)}\n\n` : ""}Instruction: ${instruction}\n\nAvailable sources:\n\n${sourceText}`;

  return callAI(apiKey, system, user);
}

export async function summarizeDocument(text, title, profile, apiKey) {
  if (apiKey === "mock") return mockSummarize(title);

  const system = `You are a research analyst. Summarize documents into structured briefs for consulting work.
${profile ? `Context: ${profile.role}, focus area: ${profile.focus}.` : ""}
Format: 3-5 bullet key findings, then 1-sentence "bottom line for consulting use".`;

  const user = `Summarize this document titled "${title}":\n\n${text.slice(0, 3000)}`;

  return callAI(apiKey, system, user);
}

export async function checkEvidence(draftText, sources, apiKey) {
  if (apiKey === "mock") return mockEvidenceCheck(draftText);

  const sourceText = sources.map((s, i) =>
    `[Source ${i + 1}: ${s.title}]\n${s.content?.slice(0, 600) || s.summary}`
  ).join("\n\n---\n\n");

  const system = `You are a fact-checking assistant. You will be given a draft document with [Source N] citations and the original sources.
For EACH sentence in the draft, check if the citation actually supports the claim made.
Respond ONLY in this exact format, one line per sentence that has an issue:
ISSUE: <quote the problematic sentence exactly as written> | <brief reason, max 12 words>
If everything checks out, respond with exactly: ALL_GOOD
Do not include any other text, preamble, or explanation.`;

  const user = `Draft:\n${draftText}\n\n---\n\nSources:\n\n${sourceText}`;

  return callAI(apiKey, system, user);
}

export async function searchPastProjects(query, allProjects, apiKey) {
  if (apiKey === "mock") return mockPastSearch();

  const projectSummaries = allProjects.map((p, i) =>
    `[Project ${i + 1}: "${p.title}"]\nSources: ${p.sources.map(s => s.title).join(", ") || "none"}\nDraft excerpt: ${(p.draft || "").slice(0, 300)}`
  ).join("\n\n---\n\n");

  const system = `You help a consultant find relevant prior work. Given a question and summaries of past projects,
identify which projects (if any) are relevant and briefly explain why. Be concise.
If nothing is relevant, say "No directly relevant prior work found."`;

  const user = `Question: "${query}"\n\nPast projects:\n\n${projectSummaries}`;

  return callAI(apiKey, system, user);
}
