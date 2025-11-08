"use client";
import * as React from "react";
import { IconListCheck } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import type { Task } from "../../../types/task";
import { format } from "date-fns";

export interface ProjectTasksProps {
  tasks: Task[];
  loading: boolean;
}

export function ProjectTasks({ tasks, loading }: ProjectTasksProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <IconListCheck className="w-5 h-5" />
          <div className="text-sm font-medium">Tasks</div>
        </div>

        <div className="text-sm text-muted-foreground">
          {loading ? "Loading…" : `${tasks.length} items`}
        </div>
      </div>

      <Separator className="my-2" />

      <div>
        {loading ? (
          <div className="py-8 text-sm text-center text-muted-foreground">
            Loading tasks…
          </div>
        ) : tasks.length === 0 ? (
          <div className="py-8 text-sm text-center text-muted-foreground">
            No tasks for this project.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {tasks.map((t) => (
              <div
                key={t.id}
                className="flex items-start justify-between gap-4 p-3 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <div>
                  <div className="font-medium">{t.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Assignee: {t.assignee ?? "Unassigned"} • Due:{" "}
                    {t.dueDate ? format(new Date(t.dueDate), "MMM d") : "—"}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      t.status === "done"
                        ? "secondary"
                        : t.status === "inprogress"
                        ? "outline"
                        : "ghost"
                    }
                  >
                    {t.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
