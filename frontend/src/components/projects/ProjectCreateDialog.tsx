"use client";
import * as React from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetAllProjectManagersQuery } from "../services/userApi"; // 💡 IMPORT

export interface ProjectCreateDialogProps {
  open: boolean;
  setOpen: (v: boolean) => void;
  isCreating: boolean;
  handleCreateProject: (ev?: React.FormEvent) => Promise<void>;
  createName: string;
  setCreateName: (v: string) => void;
  // createKey and setCreateKey props are kept for interface compatibility but logic is adjusted
  createKey: string;
  setCreateKey: (v: string) => void;
  createLead: string; // Now holds managerId (string format) or "none"
  setCreateLead: (v: string) => void;
  createDescription: string;
  setCreateDescription: (v: string) => void;
}

export function ProjectCreateDialog({
  open,
  setOpen,
  isCreating,
  handleCreateProject,
  createName,
  setCreateName,
  createKey, // Kept for compatibility but not actively used for submission
  setCreateKey, // Kept for compatibility but not actively used for submission
  createLead,
  setCreateLead,
  createDescription,
  setCreateDescription,
}: ProjectCreateDialogProps) {
  // 💡 Fetch manager data, only when the dialog is open to save resources
  const { data: managers, isLoading: isLoadingManagers } =
    useGetAllProjectManagersQuery(undefined, {
      skip: !open,
    });

  React.useEffect(() => {
    // Reset form fields when the dialog is closed
    if (!open) {
      setCreateName("");
      setCreateKey("PROJ"); // Reset to default placeholder
      setCreateLead("none"); // Reset to "none" to show placeholder
      setCreateDescription("");
    }
  }, [open, setCreateName, setCreateKey, setCreateLead, setCreateDescription]);

  const formatManagerName = (manager: any) =>
    `${manager.firstName} ${manager.lastName} (${manager.email})`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="hidden" />
      </DialogTrigger>

      <DialogContent className="max-w-md w-[92vw]">
        <DialogHeader>
          <DialogTitle>Create Project</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleCreateProject}
          className="flex flex-col gap-3 mt-4"
        >
          <div>
            <Label className="text-xs">Project Name</Label>
            <Input
              required
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              className="mt-1"
              placeholder="Website redesign"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Project Key (Placeholder)</Label>
              <Input
                value={createKey}
                onChange={(e) => setCreateKey(e.target.value.toUpperCase())}
                disabled // Disabled as key creation is delegated to the server
                className="mt-1"
                placeholder="PROJ"
              />
            </div>
            <div>
              <Label className="text-xs">Project Lead (Manager)</Label>
              {/* 💡 Searchable Select: value holds managerId or "none" */}
              <Select
                value={createLead}
                onValueChange={setCreateLead}
                disabled={isLoadingManagers || isCreating}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a Project Manager" />
                </SelectTrigger>
                <SelectContent>
                  {/* 💡 FIX: Changed value="" to value="none" to satisfy Radix UI constraint. This value will be mapped to 'undefined' in ProjectsPage.tsx */}
                  <SelectItem value="none">
                    (Unassigned - defaults to you if PM)
                  </SelectItem>
                  {isLoadingManagers && (
                    <SelectItem value="loading" disabled>
                      Loading managers...
                    </SelectItem>
                  )}
                  {managers?.map((manager) => (
                    <SelectItem key={manager.id} value={String(manager.id)}>
                      {formatManagerName(manager)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-xs">Description</Label>
            <Input
              value={createDescription}
              onChange={(e) => setCreateDescription(e.target.value)}
              className="mt-1"
              placeholder="Short description"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              type="button"
              onClick={() => setOpen(false)}
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isCreating}>
              {isCreating ? "Creating..." : "Create project"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
