"use client";

import { IconPencil, IconTrash } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import type { Project, Role } from "./types";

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
    <Card className="p-4">
      <div className="flex items-start justify-between gap-6">
        {/* Left: Project info */}
        <div className="flex items-start gap-4">
          <Avatar className="w-12 h-12">
            <AvatarFallback>{project.name.slice(0, 1)}</AvatarFallback>
          </Avatar>

          <div>
            <div className="flex items-center md:gap-20 ">
              <div className="text-lg font-semibold ">{project.name}</div>
              <Badge
                variant={project.status === "active" ? "secondary" : "outline"}
              >
                {project.status}
              </Badge>
            </div>

            <div className="max-w-md mt-2 text-sm text-muted-foreground">
              {project.description}
            </div>
          </div>
        </div>

        {/* Right: Stats + actions */}
        <div className="flex flex-col items-end gap-3 text-sm text-muted-foreground">
          {/* Project stats */}

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const newName = prompt("Edit project name", project.name);
                if (!newName) return;
                onRename?.(project.id, newName);
                toast.success("Project renamed (local)");
              }}
            >
              <IconPencil className="w-4 h-4" />
            </Button>

            {role === "admin" && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete?.(project.id)}
              >
                <IconTrash className="w-4 h-4" />
              </Button>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div>
              Lead:{" "}
              <span className="font-medium text-foreground">
                {project.lead ?? "—"}
              </span>
            </div>
            <div>
              Members:{" "}
              <span className="font-medium text-foreground">
                {project.membersCount ?? 0}
              </span>
            </div>
            <div>
              Tasks:{" "}
              <span className="font-medium text-foreground">
                {project.tasksCount ?? 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
