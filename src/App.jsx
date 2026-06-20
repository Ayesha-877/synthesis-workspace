import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import SourcesPanel from "./components/SourcesPanel";
import SynthesisPanel from "./components/SynthesisPanel";
import DraftPanel from "./components/DraftPanel";
import ProfileModal from "./components/ProfileModal";
import { loadProjects, loadProfile, saveProject, newProject } from "./lib/storage";
import { BookOpen, ArrowRight } from "lucide-react";

export default function App() {
  const [projects, setProjects] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem("synthesis_theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("synthesis_theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme(t => t === "dark" ? "light" : "dark");
  }

  const [activeId, setActiveId] = useState(null);
  const [project, setProject] = useState(null);
  const [profile, setProfile] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [highlightedSourceIndex, setHighlightedSourceIndex] = useState(null);

  useEffect(() => {
    const ps = loadProjects();
    setProjects(ps);
    setProfile(loadProfile());
    if (ps.length > 0) selectProject(ps[0].id, ps);
  }, []);

  function refreshProjects() {
    const ps = loadProjects();
    setProjects(ps);
    return ps;
  }

  function selectProject(id, ps) {
    if (!id) { setActiveId(null); setProject(null); return; }
    const list = ps || loadProjects();
    const p = list.find(x => x.id === id) || null;
    setActiveId(id);
    setProject(p);
  }

  function updateProject(updates) {
    if (!project) return;
    const updated = { ...project, ...updates, updatedAt: new Date().toISOString() };
    setProject(updated);
    saveProject(updated);
  }

  function handleProjectsChange() {
    const ps = refreshProjects();
    if (activeId && !ps.find(p => p.id === activeId)) {
      selectProject(ps[0]?.id || null, ps);
    }
  }

  const apiKey = profile?.apiKey || "";

  return (
    <>
      {/* Mobile notice */}
      <div className="mobile-notice" style={{
        display: "none", height: "100vh", alignItems: "center", justifyContent: "center",
        flexDirection: "column", padding: "32px", textAlign: "center", background: "var(--surface)",
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 14, background: "var(--accent)",
          display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16,
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M2 3h20v14H2z"/><path d="M8 21h8"/><path d="M12 17v4"/>
          </svg>
        </div>
        <div className="serif" style={{ fontSize: 22, color: "var(--ink)", marginBottom: 8 }}>
          Synthesis Workspace
        </div>
        <div style={{ fontSize: 14, color: "var(--ink-secondary)", lineHeight: 1.6 }}>
          This app is designed for desktop use.<br />
          Please open it on a laptop or desktop computer for the best experience.
        </div>
      </div>

      {/* Desktop app */}
      <div className="desktop-app" style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar
        projects={projects}
        activeId={activeId}
        onSelect={id => selectProject(id)}
        onProjectsChange={handleProjectsChange}
        onOpenProfile={() => setShowProfile(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {project ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{
            padding: "10px 16px", borderBottom: "1px solid var(--border)",
            background: "var(--surface-raised)", display: "flex", alignItems: "center", gap: 12,
          }}>
            <input
              value={project.title}
              onChange={e => updateProject({ title: e.target.value })}
              style={{
                fontSize: 14, fontWeight: 600, color: "var(--ink)", background: "none",
                border: "none", outline: "none", flex: 1, fontFamily: "inherit",
              }}
            />
            {profile?.role && (
              <div style={{
                fontSize: 11, color: "var(--ink-tertiary)", background: "var(--surface)",
                padding: "3px 10px", borderRadius: 20, border: "1px solid var(--border)",
                whiteSpace: "nowrap",
              }}>
                {profile.role}{profile.firm ? ` · ${profile.firm}` : ""}
              </div>
            )}
            {!profile?.apiKey && (
              <button onClick={() => setShowProfile(true)} style={{
                fontSize: 11, color: "var(--accent)", background: "var(--accent-soft)",
                padding: "4px 10px", borderRadius: 20, border: "1px solid #C7D5FA",
                cursor: "pointer", whiteSpace: "nowrap", fontWeight: 500,
              }}>
                Add API key to activate AI
              </button>
            )}
          </div>

          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "260px 1fr 1fr", overflow: "hidden" }}>
            <div style={{ borderRight: "1px solid var(--border)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <SourcesPanel sources={project.sources} onSourcesChange={sources => updateProject({ sources })} profile={profile} apiKey={apiKey} highlightedIndex={highlightedSourceIndex} />
            </div>
            <div style={{ borderRight: "1px solid var(--border)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <SynthesisPanel sources={project.sources} chatHistory={project.chatHistory} onChatUpdate={chatHistory => updateProject({ chatHistory })} profile={profile} apiKey={apiKey} currentProjectId={project.id} />
            </div>
            <div style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <DraftPanel draft={project.draft} onDraftChange={draft => updateProject({ draft })} sources={project.sources} profile={profile} apiKey={apiKey} onHighlightSource={setHighlightedSourceIndex} />
            </div>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface)" }}>
          <div style={{ textAlign: "center", maxWidth: 480, padding: "0 24px" }}>
            <div style={{
              width: 60, height: 60, borderRadius: 16, background: "var(--accent)",
              display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px",
              boxShadow: "0 8px 24px rgba(45,91,227,0.25)",
            }}>
              <BookOpen size={26} color="white" />
            </div>
            <div className="serif" style={{ fontSize: 28, color: "var(--ink)", marginBottom: 10 }}>
              Synthesis Workspace
            </div>
            <div style={{ fontSize: 14, color: "var(--ink-secondary)", lineHeight: 1.7, marginBottom: 28 }}>
              The research environment built for consultants.<br />
              Discover → synthesize → draft — in one place, with citations that stay alive.
            </div>

            {/* Feature pills */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 28 }}>
              {["Living citations", "Evidence checker", "Output templates", "Cross-project memory", "Mock mode for testing"].map(f => (
                <span key={f} style={{
                  fontSize: 11, padding: "4px 12px", borderRadius: 20,
                  border: "1px solid var(--border)", color: "var(--ink-secondary)",
                  background: "var(--surface-raised)",
                }}>
                  {f}
                </span>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
              <button onClick={() => {
                const p = newProject("My First Project");
                saveProject(p);
                handleProjectsChange();
                selectProject(p.id);
              }} style={{
                display: "flex", alignItems: "center", gap: 8, padding: "11px 24px",
                background: "var(--accent)", color: "white", border: "none",
                borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 500,
                boxShadow: "0 4px 12px rgba(45,91,227,0.3)", transition: "all .15s",
              }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
              >
                Start a project <ArrowRight size={15} />
              </button>
              <button onClick={() => setShowProfile(true)} style={{
                fontSize: 12, color: "var(--ink-tertiary)", background: "none",
                border: "none", cursor: "pointer",
              }}>
                Set up your professional profile first →
              </button>
            </div>
          </div>
        </div>
      )}

      {showProfile && <ProfileModal profile={profile} onSave={setProfile} onClose={() => setShowProfile(false)} />}
      </div>
    </>
  );
}
