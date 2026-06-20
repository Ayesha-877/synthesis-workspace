import { useState, useRef, useEffect } from "react";
import { Upload, Link, FileText, Loader, Trash2, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { summarizeDocument } from "../lib/claude";
import { useToast } from "./Toast";

export default function SourcesPanel({ sources, onSourcesChange, profile, apiKey, highlightedIndex }) {
  const showToast = useToast();
  const [urlInput, setUrlInput] = useState("");
  const [loadingId, setLoadingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();
  const itemRefs = useRef({});

  useEffect(() => {
    if (highlightedIndex !== null && highlightedIndex !== undefined) {
      const source = sources[highlightedIndex];
      if (source) {
        setExpandedId(source.id);
        itemRefs.current[source.id]?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [highlightedIndex]);

  async function summarize(source) {
    if (!apiKey) { showToast("Add your API key in the profile settings first.", "error"); return; }
    const id = source.id;
    setLoadingId(id);
    try {
      const summary = await summarizeDocument(source.content || source.summary || "", source.title, profile, apiKey);
      onSourcesChange(sources.map(s => s.id === id ? { ...s, summary } : s));
    } catch (e) {
      showToast("Error: " + e.message, "error");
    }
    setLoadingId(null);
  }

  async function handleFile(file) {
    if (!file) return;
    const text = await file.text();
    const source = {
      id: Date.now().toString(),
      type: "document",
      title: file.name.replace(/\.[^.]+$/, ""),
      content: text,
      summary: "",
      addedAt: new Date().toISOString(),
    };
    const updated = [...sources, source];
    onSourcesChange(updated);
    // Auto-summarize
    setLoadingId(source.id);
    try {
      const summary = await summarizeDocument(text, source.title, profile, apiKey);
      onSourcesChange([...updated.filter(s => s.id !== source.id), { ...source, summary }]);
    } catch {}
    setLoadingId(null);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function addUrl() {
    if (!urlInput.trim()) return;
    const source = {
      id: Date.now().toString(),
      type: "url",
      title: urlInput.replace(/^https?:\/\/(www\.)?/, "").split("/")[0],
      url: urlInput,
      summary: `Source from: ${urlInput}`,
      content: `URL source: ${urlInput}\n\nNote: Paste the relevant text from this page into the content field, or the AI will work from the URL reference.`,
      addedAt: new Date().toISOString(),
    };
    onSourcesChange([...sources, source]);
    setUrlInput("");
  }

  function remove(id) {
    onSourcesChange(sources.filter(s => s.id !== id));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--surface-raised)" }}>
      {/* Header */}
      <div style={{ padding: "14px 16px 10px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: "var(--ink)", marginBottom: 2 }}>Sources</div>
        <div style={{ fontSize: 11, color: "var(--ink-tertiary)" }}>{sources.length} gathered</div>
      </div>

      {/* Add document */}
      <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)" }}>
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current.click()}
          style={{
            border: `2px dashed ${dragging ? "var(--accent)" : "var(--border)"}`,
            borderRadius: 8, padding: "10px 8px", textAlign: "center",
            cursor: "pointer", transition: "all .15s",
            background: dragging ? "var(--accent-soft)" : "transparent",
          }}
        >
          <Upload size={14} color={dragging ? "var(--accent)" : "var(--ink-tertiary)"} style={{ margin: "0 auto 4px" }} />
          <div style={{ fontSize: 11, color: dragging ? "var(--accent)" : "var(--ink-tertiary)" }}>
            Drop a .txt or .md file<br />
            <span style={{ color: "var(--accent)", fontWeight: 500 }}>or click to browse</span>
          </div>
        </div>
        <input ref={fileRef} type="file" accept=".txt,.md,.csv" style={{ display: "none" }}
          onChange={e => handleFile(e.target.files[0])} />

        {/* URL input */}
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          <input
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addUrl()}
            placeholder="Paste a URL..."
            style={{
              flex: 1, padding: "6px 10px", borderRadius: 6, border: "1px solid var(--border)",
              background: "var(--surface)", fontSize: 12, color: "var(--ink)", outline: "none",
            }}
          />
          <button onClick={addUrl} style={{
            padding: "6px 10px", background: "var(--accent)", color: "white",
            border: "none", borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center",
          }}>
            <Link size={13} />
          </button>
        </div>
      </div>

      {/* Sources list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "6px 10px" }}>
        {sources.length === 0 && (
          <div style={{ padding: "24px 8px", textAlign: "center", color: "var(--ink-tertiary)", fontSize: 12, fontStyle: "italic" }}>
            Add documents or URLs to begin your research
          </div>
        )}
        {sources.map((s, i) => (
          <div key={s.id}
            ref={el => itemRefs.current[s.id] = el}
            style={{
            border: highlightedIndex === i ? "1px solid var(--accent)" : "1px solid var(--border)",
            borderRadius: 8,
            marginBottom: 8,
            background: highlightedIndex === i ? "var(--accent-soft)" : "var(--surface)",
            overflow: "hidden",
            transition: "all .25s",
          }}>
            <div style={{ padding: "9px 10px", display: "flex", alignItems: "flex-start", gap: 8 }}>
              <div style={{
                minWidth: 20, height: 20, borderRadius: 5,
                background: "var(--accent-soft)", display: "flex",
                alignItems: "center", justifyContent: "center", marginTop: 1,
              }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: "var(--accent)" }}>{i + 1}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 12, fontWeight: 500, color: "var(--ink)",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {s.title}
                </div>
                {s.url && (
                  <div style={{ fontSize: 10, color: "var(--ink-tertiary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {s.url}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {loadingId === s.id ? (
                  <Loader size={12} color="var(--accent)" style={{ animation: "spin 1s linear infinite" }} />
                ) : !s.summary ? (
                  <button onClick={() => summarize(s)} title="Summarize with AI" style={{
                    background: "none", border: "none", cursor: "pointer", color: "var(--ink-tertiary)",
                    padding: 2, display: "flex",
                  }}>
                    <Sparkles size={12} />
                  </button>
                ) : null}
                <button onClick={() => setExpandedId(expandedId === s.id ? null : s.id)} style={{
                  background: "none", border: "none", cursor: "pointer", color: "var(--ink-tertiary)", padding: 2, display: "flex",
                }}>
                  {expandedId === s.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>
                <button onClick={() => remove(s.id)} style={{
                  background: "none", border: "none", cursor: "pointer", color: "var(--ink-tertiary)", padding: 2, display: "flex",
                }}
                  onMouseEnter={e => e.currentTarget.style.color = "var(--danger)"}
                  onMouseLeave={e => e.currentTarget.style.color = "var(--ink-tertiary)"}
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
            {expandedId === s.id && (
              <div style={{ padding: "0 10px 10px", borderTop: "1px solid var(--border)" }}>
                {s.summary ? (
                  <div style={{ fontSize: 12, color: "var(--ink-secondary)", lineHeight: 1.5, paddingTop: 8, whiteSpace: "pre-wrap" }}>
                    {s.summary}
                  </div>
                ) : (
                  <div style={{ fontSize: 11, color: "var(--ink-tertiary)", paddingTop: 8, fontStyle: "italic" }}>
                    Click ✦ to generate an AI summary
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
