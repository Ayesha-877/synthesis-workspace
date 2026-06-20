import { useState, useEffect } from "react";
import { X, Save, User, Key } from "lucide-react";
import { saveProfile } from "../lib/storage";

export default function ProfileModal({ profile, onSave, onClose }) {
  const [form, setForm] = useState({
    role: "",
    firm: "",
    focus: "",
    style: "",
    apiKey: "",
    ...profile,
  });

  function handleSave() {
    saveProfile(form);
    onSave(form);
    onClose();
  }

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,17,23,0.6)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
      backdropFilter: "blur(4px)",
    }}>
      <div style={{
        background: "var(--surface-raised)", borderRadius: 12,
        border: "1px solid var(--border)", width: 480, maxWidth: "90vw",
        boxShadow: "0 24px 48px rgba(0,0,0,0.15)",
      }}>
        {/* Header */}
        <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14, color: "var(--ink)" }}>Professional Profile</div>
            <div style={{ fontSize: 12, color: "var(--ink-tertiary)", marginTop: 2 }}>
              This context shapes every AI response — like Cursor knowing your codebase
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--ink-tertiary)", padding: 4 }}>
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <div style={{ padding: "18px 20px" }}>
          {/* API Key — most important */}
          <div style={{ background: "var(--accent-soft)", border: "1px solid #C7D5FA", borderRadius: 8, padding: "12px 14px", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <Key size={13} color="var(--accent)" />
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--accent)" }}>AI API Key</span>
              <span style={{ fontSize: 10, color: "var(--accent)", background: "#C7D5FA", padding: "1px 6px", borderRadius: 10 }}>Required</span>
            </div>
            <input
              type="password"
              value={form.apiKey}
              onChange={e => setForm({ ...form, apiKey: e.target.value })}
              placeholder="sk-ant-... or AIza... or sk-or-..."
              style={{
                width: "100%", padding: "7px 10px", borderRadius: 6,
                border: "1px solid #C7D5FA", background: "var(--surface-raised)",
                fontSize: 12, color: "var(--ink)", outline: "none", fontFamily: "monospace",
              }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
              <button
                type="button"
                onClick={() => setForm({ ...form, apiKey: "mock" })}
                style={{
                  fontSize: 11, padding: "5px 10px", borderRadius: 6,
                  border: "1px solid var(--accent-green)", background: form.apiKey === "mock" ? "var(--accent-green)" : "white",
                  color: form.apiKey === "mock" ? "white" : "var(--accent-green)",
                  cursor: "pointer", fontWeight: 500,
                }}
              >
                {form.apiKey === "mock" ? "✓ Mock mode active" : "Use mock mode (no key needed)"}
              </button>
            </div>
            <div style={{ fontSize: 10, color: "var(--ink-tertiary)", marginTop: 6 }}>
              Get yours free at console.anthropic.com — stored locally in your browser only
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <Field label="Your Role" placeholder="e.g. Strategy Consultant" value={form.role} onChange={v => setForm({ ...form, role: v })} />
            <Field label="Firm / Organisation" placeholder="e.g. McKinsey, Independent" value={form.firm} onChange={v => setForm({ ...form, firm: v })} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <Field label="Focus Area / Industry" placeholder="e.g. Financial services, Southeast Asia, M&A" value={form.focus} onChange={v => setForm({ ...form, focus: v })} />
          </div>
          <div>
            <Field label="Writing Style" placeholder="e.g. Formal consulting memo, concise executive tone" value={form.style} onChange={v => setForm({ ...form, style: v })} />
          </div>
        </div>

        <div style={{ padding: "0 20px 18px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button onClick={onClose} style={{
            padding: "8px 16px", borderRadius: 7, border: "1px solid var(--border)",
            background: "none", cursor: "pointer", fontSize: 13, color: "var(--ink-secondary)",
          }}>
            Cancel
          </button>
          <button onClick={handleSave} style={{
            padding: "8px 18px", borderRadius: 7, border: "none",
            background: "var(--accent)", color: "white",
            cursor: "pointer", fontSize: 13, fontWeight: 500,
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <Save size={13} />
            Save profile
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, placeholder, value, onChange }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: "var(--ink-secondary)", marginBottom: 5 }}>
        {label}
      </label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%", padding: "7px 10px", borderRadius: 6,
          border: "1px solid var(--border)", background: "var(--surface)",
          fontSize: 12, color: "var(--ink)", outline: "none",
        }}
        onFocus={e => e.target.style.borderColor = "var(--accent)"}
        onBlur={e => e.target.style.borderColor = "var(--border)"}
      />
    </div>
  );
}
