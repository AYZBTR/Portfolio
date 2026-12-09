import api from "./api";
import { saveProjects } from "./contentCache";

export interface Project {
  _id: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  images?: string[];
  githubUrl: string;
  liveDemoUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Fetches the live project list. Callers render cached/snapshot projects
 * first (see contentCache.ts) and swap these in when they arrive, so there
 * is no need to race a short timeout here.
 */
export async function getProjects(): Promise<Project[]> {
  const res = await api.get<Project[]>("/projects");
  const projects = Array.isArray(res.data) ? res.data : [];
  saveProjects(projects);
  return projects;
}

export async function getProjectById(id: string): Promise<Project> {
  const res = await api.get<Project>(`/projects/${id}`);
  return res.data;
}

export async function createProject(
  data: Partial<Project>,
  token?: string
): Promise<Project> {
  const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
  const res = await api.post<Project>("/projects", data, config);
  return res.data;
}

export async function updateProject(
  id: string,
  data: Partial<Project>,
  token?: string
): Promise<Project> {
  const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
  const res = await api.put<Project>(`/projects/${id}`, data, config);
  return res.data;
}

export async function deleteProject(id: string, token?: string): Promise<void> {
  const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
  await api.delete(`/projects/${id}`, config);
}

export default {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};