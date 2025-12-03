"use client";
import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Loader2Icon } from "lucide-react";
import { useGetAllAssigneesQuery } from "../services/userApi";
import { useAppSelector } from "@/redux/hooks";
import type { User } from "../../../types/user";
import type {
  CreateTaskDto,
  UpdateTaskDto,
  Task,
  Role,
} from "../../../types/task";

interface TaskDialogProps {
  open: boolean;
  setOpen: (v: boolean) => void;
  isSubmitting: boolean;
  mode: "create" | "edit";
  taskToEdit?: Task;
  projectId: number;
  onSubmit: (data: CreateTaskDto | UpdateTaskDto) => Promise<void>;
  role: Role; // Pass role for permissions check
}

const statusOptions = [
  { value: "todo", label: "To Do" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
];

export function TaskManagementDialog({
  open,
  setOpen,
  isSubmitting,
  mode,
  taskToEdit,
  projectId,
  onSubmit,
  role,
}: TaskDialogProps) {
  const { user } = useAppSelector((state) => state.auth);
  const isEdit = mode === "edit";
  const isEmployee = role === "employee";

  // State initialization with taskToEdit data for editing
  const [title, setTitle] = React.useState(taskToEdit?.title || "");
  const [description, setDescription] = React.useState(
    taskToEdit?.description || ""
  );
  const [assignedToId, setAssignedToId] = React.useState(
    String(taskToEdit?.assignedTo || "")
  );
  const [dueDate, setDueDate] = React.useState<Date | undefined>(
    taskToEdit?.dueDate ? new Date(taskToEdit.dueDate) : undefined
  );
  const [status, setStatus] = React.useState(taskToEdit?.status || "todo");

  // Fetch assignable users (Employees and Project Managers)
  const { data: assignees, isLoading: isLoadingAssignees } =
    useGetAllAssigneesQuery(undefined, { skip: !open });

  // Sync state when dialog opens with new data
  React.useEffect(() => {
    if (isEdit && taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || "");
      setAssignedToId(String(taskToEdit.assignedTo || ""));
      setDueDate(taskToEdit.dueDate ? new Date(taskToEdit.dueDate) : undefined);
      setStatus(taskToEdit.status);
    } else if (open && !isEdit) {
      // Reset for create mode when opening
      setTitle("");
      setDescription("");
      setAssignedToId("");
      setDueDate(undefined);
      setStatus("todo");
    }
  }, [isEdit, taskToEdit, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !isEdit) return; // Title is only strictly required on creation
    if (!assignedToId && !isEdit) return; // Assignee is only strictly required on creation

    const baseData = {
      title,
      description: description.trim() || undefined,
      assignedToId: assignedToId ? Number(assignedToId) : undefined,
      dueDate: dueDate ? dueDate.toISOString() : undefined,
      status: status as "todo" | "inprogress" | "done",
    };

    let dataToSend: CreateTaskDto | UpdateTaskDto;

    if (isEmployee && isEdit) {
      // Employee can ONLY update these fields (backend enforces this)
      dataToSend = {
        status: baseData.status,
        description: baseData.description,
      } as UpdateTaskDto;
    } else {
      // Admin/PM can update all fields
      dataToSend = isEdit ? baseData : { ...baseData, projectId: projectId };
    }

    await onSubmit(dataToSend);
  };

  const dialogTitle = isEdit
    ? `Edit Task: ${taskToEdit?.title}`
    : "Create New Task";
  const submitText = isEdit ? "Save Changes" : "Create Task";

  // Disable fields for employee editing, except status and description
  const disableNonEmployeeUpdates = isEmployee && isEdit;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl w-[92vw]">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
          {disableNonEmployeeUpdates && (
            <p className="p-2 text-sm border rounded-md text-destructive border-destructive/50">
              You are viewing this as an Employee. You can only update the
              **Status** and **Description**.
            </p>
          )}

          <div>
            <Label htmlFor="taskTitle">Task Title*</Label>
            <Input
              id="taskTitle"
              required={!isEdit} // Not strictly required for edit if other fields are changed
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1"
              placeholder="Implement user authentication"
              disabled={isSubmitting || disableNonEmployeeUpdates}
            />
          </div>

          <div>
            <Label htmlFor="taskDescription">Description</Label>
            <Textarea
              id="taskDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 min-h-[80px]"
              placeholder="Detailed description of the task requirements."
              disabled={isSubmitting}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="taskAssignee">Assignee*</Label>
              <Select
                value={assignedToId}
                onValueChange={setAssignedToId}
                disabled={
                  isLoadingAssignees ||
                  isSubmitting ||
                  disableNonEmployeeUpdates
                }
              >
                <SelectTrigger id="taskAssignee" className="mt-1">
                  <SelectValue placeholder="Select Assignee" />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingAssignees && (
                    <SelectItem value="loading" disabled>
                      <Loader2Icon className="w-4 h-4 mr-2 animate-spin" />{" "}
                      Loading assignees...
                    </SelectItem>
                  )}
                  {assignees?.map((user: User) => (
                    <SelectItem key={user.id} value={String(user.id)}>
                      {user.firstName} {user.lastName} (
                      {user.role.replace("_", " ")})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="taskStatus">Status</Label>
              <Select
                value={status}
                onValueChange={setStatus}
                disabled={isSubmitting}
              >
                <SelectTrigger id="taskStatus" className="mt-1">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal mt-1",
                    !dueDate && "text-muted-foreground"
                  )}
                  disabled={isSubmitting || disableNonEmployeeUpdates}
                >
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={setDueDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="ghost"
              type="button"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={
                isSubmitting ||
                (isEdit && disableNonEmployeeUpdates && !description)
              } // Prevent submit if employee updates nothing but non-editable fields
            >
              {isSubmitting ? (
                <Loader2Icon className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                submitText
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
