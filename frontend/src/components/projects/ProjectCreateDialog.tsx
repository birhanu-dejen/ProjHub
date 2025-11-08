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

export interface ProjectCreateDialogProps {
  open: boolean;
  setOpen: (v: boolean) => void;
  isCreating: boolean;
  handleCreateProject: (ev?: React.FormEvent) => Promise<void>;
  createName: string;
  setCreateName: (v: string) => void;
  createKey: string;
  setCreateKey: (v: string) => void;
  createLead: string;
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
  createKey,
  setCreateKey,
  createLead,
  setCreateLead,
  createDescription,
  setCreateDescription,
}: ProjectCreateDialogProps) {
  React.useEffect(() => {
    if (!open) {
      setCreateName("");
      setCreateKey("");
      setCreateLead("");
      setCreateDescription("");
    }
  }, [open]);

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
            <Label className="text-xs">Name</Label>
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
              <Label className="text-xs">Project Key</Label>
              <Input
                value={createKey}
                onChange={(e) => setCreateKey(e.target.value.toUpperCase())}
                className="mt-1"
                placeholder="PROJ"
              />
            </div>
            <div>
              <Label className="text-xs">Lead</Label>
              <Input
                value={createLead}
                onChange={(e) => setCreateLead(e.target.value)}
                className="mt-1"
                placeholder="name or email"
              />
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
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#ed7b16] text-white"
              disabled={isCreating}
            >
              {isCreating ? "Creating..." : "Create project"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
