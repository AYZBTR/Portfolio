import { Request, Response } from "express";
import mongoose from "mongoose";
import Project from "../models/project.model";

const asString = (v: unknown): string | undefined =>
  typeof v === "string" ? v : undefined;

const asStringArray = (v: unknown): string[] | undefined =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : undefined;

/**
 * Build a plain update object from only the fields a project may have.
 * Anything else in the body (including MongoDB operators like $set/$where,
 * or fields such as _id/createdAt) is dropped, and every value is coerced to
 * the expected primitive type so nested operator objects cannot slip through.
 */
const pickProjectFields = (body: any) => {
  const src = body && typeof body === "object" ? body : {};
  const fields = {
    title: asString(src.title),
    description: asString(src.description),
    tags: asStringArray(src.tags),
    imageUrl: asString(src.imageUrl),
    images: asStringArray(src.images),
    githubUrl: asString(src.githubUrl),
    liveDemoUrl: asString(src.liveDemoUrl),
  };
  return Object.fromEntries(
    Object.entries(fields).filter(([, v]) => v !== undefined)
  ) as Partial<typeof fields>;
};

const isValidId = (id: unknown): id is string =>
  typeof id === "string" && mongoose.isValidObjectId(id);

// GET ALL PROJECTS
export const getProjects = async (_req: Request, res: Response) => {
  try {
    const projects = await Project.find();
    res.json(projects);
  } catch (error) {
    console.error("Get projects error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET SINGLE PROJECT BY ID
export const getProjectById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// CREATE PROJECT
export const createProject = async (req: Request, res: Response) => {
  try {
    const data = pickProjectFields(req.body);

    if (!data.title || !data.description) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }

    const newProject = new Project({
      title: data.title,
      description: data.description,
      tags: data.tags ?? [],
      imageUrl: data.imageUrl ?? "",
      images: data.images ?? [],
      githubUrl: data.githubUrl ?? "",
      liveDemoUrl: data.liveDemoUrl ?? "",
    });

    await newProject.save();
    res.status(201).json(newProject);
  } catch (err) {
    console.error("Create project error:", err);
    res.status(500).json({ message: "Failed to create project" });
  }
};

// UPDATE PROJECT
export const updateProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const updated = await Project.findByIdAndUpdate(
      id,
      { $set: pickProjectFields(req.body) },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(updated);
  } catch (error) {
    console.error("Update project error:", error);
    res.status(400).json({ message: "Update failed" });
  }
};

// DELETE PROJECT
export const deleteProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    await Project.findByIdAndDelete(id);
    res.json({ message: "Project deleted" });
  } catch (error) {
    console.error("Delete project error:", error);
    res.status(400).json({ message: "Delete failed" });
  }
};
