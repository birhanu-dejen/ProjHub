// frontend/src/components/projects/ProjectDetail.tsx
"use client";

import { IconPencil, IconTrash } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator"; // Added Separator for layout
import type { Project, Role } from "../../../types/project";

interface ProjectDetailProps {
  project: Project;
  role: Role;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
}

export function ProjectDetail({
  project,
  role,
  onRename,
  onDelete,
}: ProjectDetailProps) {
  return (
    <Card className="flex flex-col gap-4 p-4">
      {/* Top Row: Title, Status, and Actions */}
      <div className="flex items-start justify-between gap-6">
        <div className="flex items-start gap-4">
          <Avatar className="w-12 h-12 shrink-0">
            <AvatarFallback className="text-xl bg-primary text-primary-foreground">
              {project.name.slice(0, 1)}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold truncate">{project.name}</h1>
              <Badge
                variant={project.status === "active" ? "default" : "secondary"}
                className="capitalize shrink-0"
              >
                {project.status}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {project.description || "No project description."}
            </p>
          </div>
        </div>

        {/* Actions (Top Right) */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              const newName = prompt("Edit project name", project.name);
              if (!newName) return;
              onRename?.(project.id, newName);
              toast.success("Project rename requested.");
            }}
            title="Rename Project"
          >
            <IconPencil className="w-4 h-4" />
          </Button>

          {role === "admin" && (
            <Button
              variant="destructive"
              size="icon"
              onClick={() => onDelete?.(project.id)}
              title="Delete Project"
            >
              <IconTrash className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <Separator />

      {/* Bottom Row: Key Stats (Lead, Members, Dates) */}
      <div className="flex flex-wrap items-center text-sm gap-x-8 gap-y-2">
        <div>
          <span className="mr-1 text-muted-foreground">Lead:</span>
          <span className="font-semibold text-foreground">
            {project.lead ?? "Unassigned"}
          </span>
        </div>
        <div>
          <span className="mr-1 text-muted-foreground">Members:</span>
          <span className="font-semibold text-foreground">
            {project.membersCount ?? 0}
          </span>
        </div>
        <div>
          <span className="mr-1 text-muted-foreground">Created:</span>
          <span className="text-foreground">
            {project.createdAt
              ? new Date(project.createdAt).toLocaleDateString()
              : "—"}
          </span>
        </div>
      </div>
    </Card>
  );
}
