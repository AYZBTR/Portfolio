import snapshot from "../data/contentSnapshot.json";
import type { SiteSettings } from "./settingsApi";
import type { Project } from "./projectService";

/**
 * Stale-while-revalidate content cache.
 *
 * The backend runs on Render's free tier, which sleeps after ~15 minutes idle
 * and takes 20-50s to wake up. Instead of making visitors wait for it, the
 * site renders instantly from (in order of preference):
 *   1. the last successful API response saved in localStorage, or
 *   2. the snapshot bundled with the build (src/data/contentSnapshot.json),
 * then quietly swaps in fresh data when the API answers.
 */

const SETTINGS_KEY = "portfolio:settings:v1";
const PROJECTS_KEY = "portfolio:projects:v1";

export const SNAPSHOT_SETTINGS = snapshot.settings as SiteSettings;
export const SNAPSHOT_PROJECTS = snapshot.projects as Project[];

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or disabled (private mode): caching is best-effort.
  }
}

export function getInitialSettings(): SiteSettings {
  const cached = read<SiteSettings>(SETTINGS_KEY);
  return cached?.hero && cached.about && cached.contact ? cached : SNAPSHOT_SETTINGS;
}

export function saveSettings(settings: SiteSettings) {
  write(SETTINGS_KEY, settings);
}

export function getInitialProjects(): Project[] {
  const cached = read<Project[]>(PROJECTS_KEY);
  return Array.isArray(cached) ? cached : SNAPSHOT_PROJECTS;
}

export function saveProjects(projects: Project[]) {
  write(PROJECTS_KEY, projects);
}

export function findInitialProject(id: string): Project | null {
  return getInitialProjects().find((p) => p._id === id) ?? null;
}
