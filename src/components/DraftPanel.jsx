import { useState } from "react";
import { FileText, Wand2, Loader, Download, AlignLeft, ShieldCheck, AlertTriangle, CheckCircle2, LayoutTemplate } from "lucide-react";
import { draftSection, checkEvidence } from "../lib/claude";
import { parseCitations, splitIntoClaims } from "../lib/citations";
import { OUTPUT_TEMPLATES, getTemplateModifier } from "../lib/templates";
import { useToast } from "./Toast";

export default function DraftPanel({ draft, onDraftChange, sources, profile, apiKey, onHighlightSource }) {
  const showToast = useToast();
  const [template, setTemplate] = useState("freeform");
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [issues, setIssues] = useState(null); // null = not checked, [] = all good, [..] = issues found
  const [hoveredCitation, setHoveredCitation] = useState(null);

  const wordCount = draft.trim() ? draft.trim().split(/\s+/).filter(Boolean).length : 0;

  async function generateSection() {
    if (!instruction.trim()) return;
    if (!apiKey) { showToast("Add your AI API key in profile settings first.", "error"); return; }
    if (sources.length === 0) { showToast("Add sources before drafting.", "error"); return; }

    setLoading(true);
    setIssues(null);
    try {
      const section = await draftSection(instruction, sources, draft, profile, apiKey, getTemplateModifier(template));
      onDraftChange(draft ? draft + "\n\n" + section : section);
      setInstruction("");
    } catch (e) {
      showToast("Error: " + e.message, "error");
    }
    setLoading(false);
  }

  async function runEvidenceCheck() {
    if (!apiKey) { showToast("Add your API key in profile settings first.", "error"); return; }
    if (!draft.trim()) { showToast("Nothing to check yet — generate or write a draft first.", "error"); return; }
    if (sources.length === 0) { showToast("No sources to check against.", "error"); return; }

    setChecking(true);
    try {
      const result = await checkEvidence(draft, sources, apiKey);
      if (result.trim().startsWith("ALL_GOOD")) {
        setIssues([]);
      } else {
        const parsed = result
          .split("\n")
          .filter(line => line.startsWith("ISSUE:"))
          .map(line => {
            const rest = line.replace("ISSUE:", "").trim();
            const [sentence, reason] = rest.split("|").map(s => s.trim());
            return { sentence, reason };
          });
        setIssues(parsed);
      }
    } catch (e) {
      showToast("Error: " + e.message, "error");
    }
    setChecking(false);
  }

  function downloadDraft() {
    const blob = new Blob([draft], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "synthesis-draft.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  const DRAFT_PROMPTS = [
    "Write an executive summary based on my sources",
    "Draft a findings section with key insights",
    "Write a risks and challenges section",
    "Draft strategic recommendations",
    "Write a conclusion",
  ];

  // Build paragraphs -> segments for rendering
  const paragraphs = draft.split(/\n\n+/).filter(p => p.trim());

  function isFlagged(sentenceText) {
    if (!issues || issues.length === 0) return null;
    return issues.find(issue =>
      sentenceText.includes(issue.sentence.slice(0, 30)) || issue.sentence.includes(sentenceText.slice(0, 30))
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--surface-raised)" }}>
      {/* Header */}
      <div style={{ padding: "14px 16px 10px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: "var(--ink)", display: "flex", alignItems: "center", gap: 6 }}>
            <FileText size={13} color="var(--accent-green)" />
            Draft
          </div>
          <div style={{ fontSize: 11, color: "var(--ink-tertiary)" }}>
            {wordCount > 0 ? `${wordCount} words · living document` : "Living document with source links"}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {draft && (
            <>
              <button onClick={runEvidenceCheck} disabled={checking} title="Check that every claim is supported by sources" style={{
                display: "flex", alignItems: "center", gap: 5, padding: "5px 10px",
                border: "1px solid var(--border)", borderRadius: 6, background: "none",
                cursor: "pointer", fontSize: 11, color: "var(--ink-secondary)",
              }}>
                {checking ? <Loader size={11} style={{ animation: "spin 1s linear infinite" }} /> : <ShieldCheck size={11} />}
                {checking ? "Checking…" : "Check evidence"}
              </button>
              <button onClick={() => setEditing(!editing)} style={{
                display: "flex", alignItems: "center", gap: 5, padding: "5px 10px",
                border: "1px solid var(--border)", borderRadius: 6,
                background: editing ? "var(--accent-soft)" : "none",
                cursor: "pointer", fontSize: 11, color: editing ? "var(--accent)" : "var(--ink-secondary)",
              }}>
                {editing ? "View" : "Edit"}
              </button>
              <button onClick={downloadDraft} style={{
                display: "flex", alignItems: "center", gap: 5, padding: "5px 10px",
                border: "1px solid var(--border)", borderRadius: 6, background: "none",
                cursor: "pointer", fontSize: 11, color: "var(--ink-secondary)",
              }}>
                <Download size={11} />
                Export
              </button>
            </>
          )}
        </div>
      </div>

      {/* Evidence check result banner */}
      {issues !== null && (
        <div style={{
          padding: "8px 14px", borderBottom: "1px solid var(--border)",
          background: issues.length === 0 ? "var(--accent-green-soft)" : "var(--danger-soft)",
          display: "flex", alignItems: "center", gap: 6, fontSize: 12,
          color: issues.length === 0 ? "var(--accent-green)" : "var(--danger)",
        }}>
          {issues.length === 0 ? (
            <><CheckCircle2 size={13} /> All claims check out against your sources</>
          ) : (
            <><AlertTriangle size={13} /> {issues.length} claim{issues.length > 1 ? "s" : ""} need attention — see highlights below</>
          )}
        </div>
      )}

      {/* AI draft instruction */}
      <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div style={{ fontSize: 11, fontWeight: 500, color: "var(--ink-secondary)" }}>
            Generate a section with AI
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <LayoutTemplate size={11} color="var(--ink-tertiary)" />
            <select
              value={template}
              onChange={e => setTemplate(e.target.value)}
              title={OUTPUT_TEMPLATES[template]?.description}
              style={{
                fontSize: 10, padding: "3px 6px", borderRadius: 5,
                border: "1px solid var(--border)", background: "var(--surface-raised)",
                color: "var(--ink-secondary)", outline: "none", cursor: "pointer",
              }}
            >
              {Object.entries(OUTPUT_TEMPLATES).map(([key, t]) => (
                <option key={key} value={key}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
          <input
            value={instruction}
            onChange={e => setInstruction(e.target.value)}
            onKeyDown={e => e.key === "Enter" && generateSection()}
            placeholder="e.g. Write an executive summary…"
            style={{
              flex: 1, padding: "7px 10px", borderRadius: 6, border: "1px solid var(--border)",
              background: "var(--surface-raised)", fontSize: 12, color: "var(--ink)", outline: "none",
            }}
            onFocus={e => e.target.style.borderColor = "var(--accent-green)"}
            onBlur={e => e.target.style.borderColor = "var(--border)"}
          />
          <button onClick={generateSection} disabled={loading || !instruction.trim()} style={{
            padding: "7px 12px", background: instruction.trim() && !loading ? "var(--accent-green)" : "var(--border)",
            color: "white", border: "none", borderRadius: 6, cursor: instruction.trim() && !loading ? "pointer" : "default",
            display: "flex", alignItems: "center", gap: 5, fontSize: 12, transition: "background .15s",
          }}>
            {loading ? <Loader size={12} style={{ animation: "spin 1s linear infinite" }} /> : <Wand2 size={12} />}
            {loading ? "Writing…" : "Draft"}
          </button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {DRAFT_PROMPTS.map((p, i) => (
            <button key={i} onClick={() => setInstruction(p)} style={{
              fontSize: 10, padding: "3px 8px", borderRadius: 20,
              border: "1px solid var(--border)", background: "var(--surface-raised)",
              cursor: "pointer", color: "var(--ink-secondary)", transition: "all .1s",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent-green)"; e.currentTarget.style.color = "var(--accent-green)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--ink-secondary)"; }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Draft content */}
      <div style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column", overflowY: "auto" }}>
        {!draft && (
          <div style={{
            position: "absolute", top: "50%", left: "50%",
            transform: "translate(-50%, -50%)", textAlign: "center",
            pointerEvents: "none", zIndex: 1,
          }}>
            <AlignLeft size={28} color="var(--border)" style={{ margin: "0 auto 8px" }} />
            <div style={{ fontSize: 13, color: "var(--ink-tertiary)" }}>Your draft appears here</div>
            <div style={{ fontSize: 11, color: "var(--ink-tertiary)", marginTop: 3 }}>
              Generate sections with AI or type directly
            </div>
          </div>
        )}

        {editing || !draft ? (
          <textarea
            value={draft}
            onChange={e => onDraftChange(e.target.value)}
            style={{
              flex: 1, padding: "16px", border: "none", outline: "none",
              resize: "none", fontSize: 13, lineHeight: 1.8, color: "var(--ink)",
              fontFamily: "Inter, sans-serif", background: "var(--surface-raised)", minHeight: "100%",
            }}
          />
        ) : (
          <div style={{ padding: "16px", fontSize: 13, lineHeight: 1.9, color: "var(--ink)" }}>
            {paragraphs.map((para, pi) => {
              const segments = parseCitations(para);
              const flagged = isFlagged(para);
              return (
                <p key={pi} style={{
                  marginBottom: 14, padding: flagged ? "6px 10px" : 0,
                  background: flagged ? "var(--danger-soft)" : "transparent",
                  borderRadius: flagged ? 6 : 0,
                  borderLeft: flagged ? "3px solid var(--danger)" : "none",
                }}>
                  {segments.map((seg, si) => {
                    if (seg.type === "text") return <span key={si}>{seg.content}</span>;
                    const source = sources[seg.sourceIndex - 1];
                    const isHovered = hoveredCitation === `${pi}-${si}`;
                    return (
                      <button
                        key={si}
                        onClick={() => onHighlightSource && onHighlightSource(seg.sourceIndex - 1)}
                        onMouseEnter={() => setHoveredCitation(`${pi}-${si}`)}
                        onMouseLeave={() => setHoveredCitation(null)}
                        title={source ? `Jump to: ${source.title}` : "Source not found"}
                        style={{
                          display: "inline-flex", alignItems: "center", justifyContent: "center",
                          minWidth: 18, height: 18, fontSize: 10, fontWeight: 600,
                          borderRadius: 4, border: "none", cursor: "pointer",
                          background: isHovered ? "var(--accent)" : "var(--accent-soft)",
                          color: isHovered ? "white" : "var(--accent)",
                          margin: "0 2px", padding: "0 4px", verticalAlign: "middle",
                          transition: "all .1s",
                        }}
                      >
                        {seg.sourceIndex}
                      </button>
                    );
                  })}
                  {flagged && (
                    <div style={{ fontSize: 10, color: "var(--danger)", marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                      <AlertTriangle size={10} /> {flagged.reason}
                    </div>
                  )}
                </p>
              );
            })}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
