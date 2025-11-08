import { User } from "./user";
import { Task } from "./task";

export interface Project {
  id: number;
  name: string;
  description?: string;
  ownerId: number; // User who created the project (Admin or Project Manager)
  owner?: User;
  tasks?: Task[];
  createdAt: string;
  updatedAt: string;
}

/** DTOs (Data Transfer Objects) */
export interface CreateProjectDto {
  name: string;
  description?: string;
}

export interface UpdateProjectDto {
  name?: string;
  description?: string;
}
// Types shared across project-related components

export type Role = "admin" | "project_manager" | "employee";

export interface Project {
  id: string;
  name: string;
  key?: string;
  description?: string;
  lead?: string;
  status?: "active" | "archived" | "on-hold";
  membersCount?: number;
  tasksCount?: number;
  createdAt?: string;
}

export interface Task {
  id: string;
  title: string;
  assignee?: string;
  status?: "todo" | "inprogress" | "done";
  dueDate?: string | null;
}

export interface PaginatedMeta {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface FetchProjectsResult {
  data: Project[];
  meta: PaginatedMeta;
}
