// Persistence layer — uses localStorage for Week 1
// Swap these functions with Firestore calls in Week 3

const KEY_PROJECTS = "synthesis_projects";
const KEY_PROFILE = "synthesis_profile";

export function saveProject(project) {
  const projects = loadProjects();
  const idx = projects.findIndex(p => p.id === project.id);
  if (idx >= 0) projects[idx] = project;
  else projects.unshift(project);
  localStorage.setItem(KEY_PROJECTS, JSON.stringify(projects));
  return project;
}

export function loadProjects() {
  try {
    return JSON.parse(localStorage.getItem(KEY_PROJECTS) || "[]");
  } catch { return []; }
}

export function loadProject(id) {
  return loadProjects().find(p => p.id === id) || null;
}

export function deleteProject(id) {
  const projects = loadProjects().filter(p => p.id !== id);
  localStorage.setItem(KEY_PROJECTS, JSON.stringify(projects));
}

export function saveProfile(profile) {
  localStorage.setItem(KEY_PROFILE, JSON.stringify(profile));
}

export function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(KEY_PROFILE) || "null");
  } catch { return null; }
}

export function newProject(title = "Untitled Project") {
  return {
    id: Date.now().toString(),
    title,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    sources: [],
    draft: "",
    chatHistory: [],
  };
}
