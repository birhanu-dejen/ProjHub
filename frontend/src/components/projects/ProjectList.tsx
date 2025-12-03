// frontend/src/components/projects/ProjectList.tsx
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
import { Skeleton } from "@/components/ui/skeleton"; // Added for loading state UI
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
    <Card className="flex flex-col h-full p-1 md:p-4">
      {" "}
      {/* Added flex-col and h-full */}
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <IconFolder className="w-5 h-5 text-primary" />
          <div>
            <div className="text-lg font-semibold">Projects</div>
            <div className="text-xs text-muted-foreground">
              {meta.totalItems} Total
            </div>
          </div>
        </div>
      </div>
      <Separator className="my-3" />
      {/* Project list */}
      <ScrollArea className="flex-1">
        {" "}
        {/* Adjusted height to fill remaining space */}
        <div className="flex flex-col gap-2 p-1">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-md">
                <Skeleton className="rounded-full w-9 h-9" />
                <div className="space-y-2">
                  <Skeleton className="w-40 h-4" />
                  <Skeleton className="w-64 h-3" />
                </div>
              </div>
            ))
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
                  className={`group flex items-start gap-3 p-3 rounded-md w-full text-left transition-colors border ${
                    isSelected
                      ? "bg-primary/10 dark:bg-primary/20 border-primary dark:border-primary/50 shadow-sm"
                      : "hover:bg-muted/50 border-transparent"
                  }`}
                >
                  <Avatar className="w-9 h-9 mt-0.5">
                    <AvatarFallback className="text-sm bg-primary text-primary-foreground">
                      {(p.name || "P").slice(0, 1)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium truncate">{p.name}</div>
                      <Badge
                        variant={
                          p.status === "active" ? "default" : "secondary"
                        }
                        className="text-xs shrink-0"
                      >
                        {p.status}
                      </Badge>
                    </div>

                    <div className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {p.description || "No description provided."}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ScrollArea>
      {/* Pagination (simplified with icons) */}
      <div className="flex items-center justify-end p-1 mt-3">
        <div className="flex items-center gap-3">
          <div className="text-sm text-muted-foreground">
            Page {meta.currentPage} of {meta.totalPages}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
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
