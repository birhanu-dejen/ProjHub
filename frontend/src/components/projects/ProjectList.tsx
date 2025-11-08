"use client";

import * as React from "react";
import { IconFolder } from "@tabler/icons-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import type { Project, PaginatedMeta, Role } from "../../../types/project";

export interface ProjectListProps {
  list: Project[];
  meta: PaginatedMeta;
  isLoading: boolean;
  selected: Project | null;
  setSelected: (p: Project | null) => void;
  page: number;
  setPage: (p: number) => void;
  pageSize: number;
  setPageSize: (ps: number) => void;
  role: Role;
}

export function ProjectList({
  list,
  meta,
  isLoading,
  selected,
  setSelected,
  page,
  setPage,
}: ProjectListProps) {
  return (
    <Card className="p-1 md:p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <IconFolder className="w-5 h-5 text-muted-foreground" />
          <div>
            <div className="text-sm font-medium">Projects</div>
          </div>
        </div>
        {/* Create/search removed from here per request */}
      </div>

      <Separator className="my-3" />

      {/* Project list */}
      <ScrollArea className="h-[60vh]">
        <div className="flex flex-col gap-2">
          {isLoading ? (
            <div className="py-6 text-sm text-center text-muted-foreground">
              Loading projects…
            </div>
          ) : list.length === 0 ? (
            <div className="py-6 text-sm text-center text-muted-foreground">
              No projects found.
            </div>
          ) : (
            list.map((p) => {
              const isSelected = selected?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p)}
                  className={`group flex items-start gap-3 p-3 rounded-md w-full text-left transition-colors ${
                    isSelected
                      ? "bg-slate-50 dark:bg-slate-800 border border-slate-200"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Avatar className="w-9 h-9">
                    <AvatarFallback>
                      {(p.name || "P").slice(0, 1)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">{p.name}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            p.status === "active" ? "secondary" : "outline"
                          }
                        >
                          {p.status}
                        </Badge>
                        <div className="text-xs text-right text-muted-foreground">
                          {p.tasksCount ?? 0} tasks
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 text-xs text-muted-foreground line-clamp-2">
                      {p.description}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ScrollArea>

      {/* Pagination (simplified with icons) */}
      <div className="flex items-center justify-end mt-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-3">
          <div>
            Page {meta.currentPage} of {meta.totalPages}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setPage(Math.min(meta.totalPages, page + 1))}
              disabled={page >= meta.totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
