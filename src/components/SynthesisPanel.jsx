import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Loader, Bot, User, RefreshCw, History } from "lucide-react";
import { synthesizeSources, searchPastProjects } from "../lib/claude";
import { loadProjects } from "../lib/storage";
import { useToast } from "./Toast";

const STARTER_PROMPTS = [
  "What are the key themes across my sources?",
  "What are the main risks identified?",
  "Summarize the strategic recommendations",
  "What gaps exist in the current evidence?",
  "Compare the different perspectives in my sources",
];

export default function SynthesisPanel({ sources, chatHistory, onChatUpdate, profile, apiKey, currentProjectId }) {
  const showToast = useToast();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pastSearchLoading, setPastSearchLoading] = useState(false);
  const bottomRef = useRef();
  const textareaRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  async function send(query) {
    const q = (query || input).trim();
    if (!q) return;
    if (!apiKey) { showToast("Add your API key in the profile settings first.", "error"); return; }
    if (sources.length === 0) { showToast("Add at least one source before asking questions.", "error"); return; }

    setInput("");
    setLoading(true);

    const userMsg = { role: "user", content: q, ts: Date.now() };
    onChatUpdate([...chatHistory, userMsg]);

    try {
      const answer = await synthesizeSources(q, sources, profile, apiKey);
      const aiMsg = { role: "assistant", content: answer, ts: Date.now(), sourceCount: sources.length };
      onChatUpdate([...chatHistory, userMsg, aiMsg]);
    } catch (e) {
      const errMsg = { role: "error", content: e.message, ts: Date.now() };
      onChatUpdate([...chatHistory, userMsg, errMsg]);
    }
    setLoading(false);
  }

  async function searchPastWork() {
    if (!apiKey) { showToast("Add your API key in profile settings first.", "error"); return; }
    const allProjects = loadProjects().filter(p => p.id !== currentProjectId && (p.sources?.length > 0 || p.draft));
    if (allProjects.length === 0) {
      onChatUpdate([...chatHistory, { role: "assistant", content: "No other projects yet — this is your first one. As you build more projects, I'll be able to search across them for relevant prior work.", ts: Date.now(), sourceCount: 0 }]);
      return;
    }

    const q = "What have we researched before that's relevant to this project?";
    setPastSearchLoading(true);
    const userMsg = { role: "user", content: `🔍 Search past projects: "${project_title_placeholder(sources)}"`, ts: Date.now() };
    onChatUpdate([...chatHistory, userMsg]);

    try {
      const answer = await searchPastProjects(q, allProjects, apiKey);
      const aiMsg = { role: "assistant", content: answer, ts: Date.now(), sourceCount: 0, isPastSearch: true };
      onChatUpdate([...chatHistory, userMsg, aiMsg]);
    } catch (e) {
      onChatUpdate([...chatHistory, userMsg, { role: "error", content: e.message, ts: Date.now() }]);
    }
    setPastSearchLoading(false);
  }

  function project_title_placeholder(sources) {
    return sources.length > 0 ? `current project (${sources.length} sources)` : "current project";
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();      send();
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--surface)" }}>
      {/* Header */}
      <div style={{ padding: "14px 16px 10px", borderBottom: "1px solid var(--border)", background: "var(--surface-raised)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: "var(--ink)", display: "flex", alignItems: "center", gap: 6 }}>
            <Sparkles size={13} color="var(--accent)" />
            AI Synthesis
          </div>
          <div style={{ fontSize: 11, color: "var(--ink-tertiary)" }}>
            {sources.length > 0 ? `Analysing ${sources.length} source${sources.length > 1 ? "s" : ""}` : "Add sources to begin"}
          </div>
        </div>
        <button onClick={searchPastWork} disabled={pastSearchLoading} title="Search across your past projects for relevant prior work" style={{
          display: "flex", alignItems: "center", gap: 5, padding: "5px 10px",
          border: "1px solid var(--border)", borderRadius: 6, background: "none",
          cursor: "pointer", fontSize: 11, color: "var(--ink-secondary)", whiteSpace: "nowrap",
        }}>
          {pastSearchLoading ? <Loader size={11} style={{ animation: "spin 1s linear infinite" }} /> : <History size={11} />}
          Past work
        </button>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
        {chatHistory.length === 0 && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div className="serif" style={{ fontSize: 17, color: "var(--ink)", marginBottom: 6 }}>
                Ask anything about your sources
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-tertiary)" }}>
                The AI synthesizes across all gathered documents — never just one at a time.
              </div>
            </div>
            {/* Starter prompts */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {STARTER_PROMPTS.map((p, i) => (
                <button key={i} onClick={() => send(p)} style={{
                  textAlign: "left", padding: "9px 12px", borderRadius: 8,
                  border: "1px solid var(--border)", background: "var(--surface-raised)",
                  cursor: "pointer", fontSize: 12, color: "var(--ink-secondary)",
                  transition: "all .12s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--ink-secondary)"; }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatHistory.map((msg, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            {msg.role === "user" && (
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <div style={{
                  maxWidth: "80%", padding: "9px 12px", borderRadius: "12px 12px 3px 12px",
                  background: "var(--accent)", color: "white", fontSize: 13, lineHeight: 1.5,
                }}>
                  {msg.content}
                </div>
                <div style={{
                  width: 26, height: 26, borderRadius: "50%", background: "var(--accent-soft)",
                  display: "flex", alignItems: "center", justifyContent: "center", minWidth: 26,
                }}>
                  <User size={12} color="var(--accent)" />
                </div>
              </div>
            )}
            {msg.role === "assistant" && (
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: "50%", background: "#EEF2FD",
                  display: "flex", alignItems: "center", justifyContent: "center", minWidth: 26,
                }}>
                  <Bot size={12} color="var(--accent)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{
                    padding: "10px 13px", borderRadius: "3px 12px 12px 12px",
                    background: "var(--surface-raised)", border: "1px solid var(--border)",
                    fontSize: 13, color: "var(--ink)", lineHeight: 1.6, whiteSpace: "pre-wrap",
                  }}>
                    {msg.content}
                  </div>
                  <div style={{ fontSize: 10, color: "var(--ink-tertiary)", marginTop: 4, marginLeft: 2 }}>
                    Synthesized from {msg.sourceCount} source{msg.sourceCount > 1 ? "s" : ""}
                  </div>
                </div>
              </div>
            )}
            {msg.role === "error" && (
              <div style={{
                padding: "8px 12px", borderRadius: 8, background: "var(--danger-soft)",
                border: "1px solid #F5C6C6", fontSize: 12, color: "var(--danger)",
              }}>
                Error: {msg.content}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <div style={{
              width: 26, height: 26, borderRadius: "50%", background: "#EEF2FD",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Loader size={12} color="var(--accent)" style={{ animation: "spin 1s linear infinite" }} />
            </div>
            <div style={{
              padding: "10px 13px", borderRadius: "3px 12px 12px 12px",
              background: "var(--surface-raised)", border: "1px solid var(--border)",
              fontSize: 12, color: "var(--ink-tertiary)", fontStyle: "italic",
            }}>
              Synthesizing across your sources…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "12px", borderTop: "1px solid var(--border)", background: "var(--surface-raised)" }}>
        {chatHistory.length > 0 && (
          <button onClick={() => onChatUpdate([])} style={{
            fontSize: 11, color: "var(--ink-tertiary)", background: "none", border: "none",
            cursor: "pointer", display: "flex", alignItems: "center", gap: 4, marginBottom: 8,
          }}>
            <RefreshCw size={10} /> Clear chat
          </button>
        )}
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your sources… (Enter to send)"
            rows={2}
            style={{
              flex: 1, padding: "9px 12px", borderRadius: 8,
              border: "1px solid var(--border)", background: "var(--surface)",
              fontSize: 13, color: "var(--ink)", outline: "none",
              resize: "none", lineHeight: 1.5, fontFamily: "inherit",
            }}
            onFocus={e => e.target.style.borderColor = "var(--accent)"}
            onBlur={e => e.target.style.borderColor = "var(--border)"}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} style={{
            padding: "9px 14px", background: input.trim() && !loading ? "var(--accent)" : "var(--border)",
            color: "white", border: "none", borderRadius: 8, cursor: input.trim() && !loading ? "pointer" : "default",
            display: "flex", alignItems: "center", gap: 6, fontSize: 13, transition: "background .15s",
          }}>
            <Send size={13} />
          </button>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
