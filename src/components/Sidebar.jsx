import { useState } from "react";
import { Plus, FolderOpen, Settings, ChevronRight, Trash2, BookOpen, Sun, Moon } from "lucide-react";
import { newProject, saveProject, deleteProject } from "../lib/storage";

export default function Sidebar({ projects, activeId, onSelect, onProjectsChange, onOpenProfile, theme, onToggleTheme }) {
  const [hoveredId, setHoveredId] = useState(null);

  function handleNew() {
    const p = newProject("New Project");
    saveProject(p);
    onProjectsChange();
    onSelect(p.id);
  }

  function handleDelete(e, id) {
    e.stopPropagation();
    if (confirm("Delete this project?")) {
      deleteProject(id);
      onProjectsChange();
      if (activeId === id) onSelect(null);
    }
  }

  return (
    <aside style={{
      width: 220,
      minWidth: 220,
      background: "var(--ink)",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      borderRight: "1px solid #1E2235",
    }}>
      {/* Logo */}
      <div style={{ padding: "18px 16px 14px", borderBottom: "1px solid #1E2235" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 7,
            background: "var(--accent)", display: "flex",
            alignItems: "center", justifyContent: "center",
          }}>
            <BookOpen size={14} color="white" />
          </div>
          <div>
            <div className="serif" style={{ color: "white", fontSize: 15, lineHeight: 1.2 }}>Synthesis</div>
            <div style={{ color: "#5A6280", fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase" }}>Research Workspace</div>
          </div>
        </div>
      </div>

      {/* New Project button */}
      <div style={{ padding: "10px 12px 6px" }}>
        <button onClick={handleNew} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 7,
          background: "#1A1F35", border: "1px dashed #2D3354",
          borderRadius: 7, padding: "7px 10px", cursor: "pointer",
          color: "#8B91A7", fontSize: 12, transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "white"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#2D3354"; e.currentTarget.style.color = "#8B91A7"; }}
        >
          <Plus size={13} />
          New project
        </button>
      </div>

      {/* Projects list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 8px" }}>
        <div style={{ color: "#3D4460", fontSize: 10, fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", padding: "8px 8px 4px" }}>
          Projects
        </div>
        {projects.length === 0 && (
          <div style={{ color: "#3D4460", fontSize: 12, padding: "8px 8px", fontStyle: "italic" }}>
            No projects yet
          </div>
        )}
        {projects.map(p => (
          <div key={p.id}
            onMouseEnter={() => setHoveredId(p.id)}
            onMouseLeave={() => setHoveredId(null)}
            onClick={() => onSelect(p.id)}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "7px 8px", borderRadius: 7, cursor: "pointer",
              background: activeId === p.id ? "#1A1F35" : "transparent",
              marginBottom: 1, transition: "background .1s",
            }}
            onMouseOver={e => { if (activeId !== p.id) e.currentTarget.style.background = "#141828"; }}
            onMouseOut={e => { if (activeId !== p.id) e.currentTarget.style.background = "transparent"; }}
          >
            <FolderOpen size={13} color={activeId === p.id ? "var(--accent)" : "#5A6280"} style={{ minWidth: 13 }} />
            <span style={{
              flex: 1, color: activeId === p.id ? "white" : "#8B91A7",
              fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {p.title}
            </span>
            {(hoveredId === p.id) && (
              <button onClick={e => handleDelete(e, p.id)} style={{
                background: "none", border: "none", cursor: "pointer",
                color: "#5A6280", padding: 2, display: "flex",
              }}
                onMouseEnter={e => e.currentTarget.style.color = "var(--danger)"}
                onMouseLeave={e => e.currentTarget.style.color = "#5A6280"}
              >
                <Trash2 size={11} />
              </button>
            )}
            {activeId === p.id && <ChevronRight size={11} color="var(--accent)" />}
          </div>
        ))}
      </div>

      {/* Theme toggle + Profile button */}
      <div style={{ padding: "10px 12px", borderTop: "1px solid #1E2235", display: "flex", flexDirection: "column", gap: 2 }}>
        <button onClick={onToggleTheme} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 8,
          background: "none", border: "none", cursor: "pointer",
          color: "#5A6280", fontSize: 12, padding: "6px 8px", borderRadius: 7,
          transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "#1A1F35"; e.currentTarget.style.color = "white"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#5A6280"; }}
        >
          {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
        <button onClick={onOpenProfile} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 8,
          background: "none", border: "none", cursor: "pointer",
          color: "#5A6280", fontSize: 12, padding: "6px 8px", borderRadius: 7,
          transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "#1A1F35"; e.currentTarget.style.color = "white"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#5A6280"; }}
        >
          <Settings size={13} />
          Professional profile
        </button>
      </div>
    </aside>
  );
}
