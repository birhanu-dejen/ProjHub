"use client";
import * as React from "react";
import {
  IconListCheck,
  IconPlus,
  IconEdit,
  IconTrash,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GenericDataTable } from "../generic-data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import type {
  Task,
  UpdateTaskDto,
  CreateTaskDto,
  Role,
} from "../../../types/task";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconDotsVertical } from "@tabler/icons-react";
import { TaskManagementDialog } from "./TaskMangementDialog";
import {
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useCreateTaskMutation,
} from "../services/taskApi";
import { useAppSelector } from "@/redux/hooks";

// Define the shape for table rows
export interface TaskTableData extends Task {}

export interface ProjectTasksProps {
  tasks: Task[];
  loading: boolean;
  projectId: number;
  role: Role;
  refetchTasks: () => void;
}

// Columns definition (outside component for stability)
const taskColumns: ColumnDef<TaskTableData>[] = [
  {
    accessorKey: "title",
    header: "Task",
    cell: ({ row }) => <div className="font-medium">{row.original.title}</div>,
  },
  {
    accessorKey: "assignee",
    header: "Assignee",
    cell: ({ row }) => (
      <div className="text-sm text-muted-foreground">
        {row.original.assignee ?? "Unassigned"}
      </div>
    ),
  },
  {
    accessorKey: "dueDate",
    header: "Due Date",
    cell: ({ row }) => (
      <div className="text-sm text-muted-foreground">
        {row.original.dueDate
          ? format(new Date(row.original.dueDate), "MMM d, yyyy")
          : "—"}
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        variant={
          row.original.status === "done"
            ? "default"
            : row.original.status === "inprogress"
            ? "secondary"
            : "outline"
        }
        className="capitalize"
      >
        {row.original.status}
      </Badge>
    ),
  },
];

export function ProjectTasks({
  tasks,
  loading,
  projectId,
  role,
  refetchTasks,
}: ProjectTasksProps) {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [dialogMode, setDialogMode] = React.useState<"create" | "edit">(
    "create"
  );
  const [taskToEdit, setTaskToEdit] = React.useState<Task | undefined>(
    undefined
  );

  const [createTaskApi, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateTaskApi, { isLoading: isUpdating }] = useUpdateTaskMutation();
  const [deleteTaskApi] = useDeleteTaskMutation();
  const isSubmitting = isCreating || isUpdating;

  const { user } = useAppSelector((state) => state.auth);

  const handleOpenCreate = () => {
    setDialogMode("create");
    setTaskToEdit(undefined);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setDialogMode("edit");
    setTaskToEdit(task);
    setIsDialogOpen(true);
  };

  const handleDeleteTask = async (id: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this task? This cannot be undone."
      )
    )
      return;
    try {
      await deleteTaskApi(id).unwrap();
      toast.success("Task deleted successfully");
      refetchTasks(); // Explicitly refetch the task list for the current project
    } catch (error) {
      toast.error("Failed to delete task. Check console for details.");
    }
  };

  const handleCreateOrUpdate = async (data: CreateTaskDto | UpdateTaskDto) => {
    try {
      if (dialogMode === "create") {
        await createTaskApi(data as CreateTaskDto).unwrap();
        toast.success("Task created successfully");
      } else if (taskToEdit && dialogMode === "edit") {
        await updateTaskApi({
          id: taskToEdit.id,
          data: data as UpdateTaskDto,
        }).unwrap();
        toast.success("Task updated successfully");
      }
      refetchTasks(); // Trigger refetch on success
      setIsDialogOpen(false);
    } catch (error) {
      const msg =
        dialogMode === "create"
          ? "Failed to create task"
          : "Failed to update task";
      toast.error(msg + ". Check console for details.");
      throw error;
    }
  };

  // Column with Actions dropdown
  const actionColumn: ColumnDef<TaskTableData> = {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const task = row.original;
      const isAdminOrPM = role === "admin" || role === "project_manager";

      // Employee can only edit if assigned to them
      const isAssignedEmployee =
        role === "employee" && user?.id === task.assignedTo;

      const canEdit = isAdminOrPM || isAssignedEmployee;
      // PM of project can delete, Admin can delete
      const canDelete =
        isAdminOrPM || (role === "project_manager" && user?.id === projectId);

      return (
        <div className="flex items-center justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground"
              >
                <IconDotsVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {canEdit && (
                <DropdownMenuItem onClick={() => handleOpenEdit(task)}>
                  <IconEdit className="inline mr-2 size-4" /> Edit Task
                </DropdownMenuItem>
              )}
              {canDelete && (
                <DropdownMenuItem
                  onClick={() => handleDeleteTask(task.id)}
                  className="text-destructive"
                >
                  <IconTrash className="inline mr-2 size-4" /> Delete Task
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  };

  const columnsWithActions = React.useMemo(
    () => [...taskColumns, actionColumn],
    [role, user]
  );

  return (
    <Card className="flex flex-col p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <IconListCheck className="w-5 h-5 text-primary" />
          <div className="text-lg font-semibold">Project Tasks</div>
        </div>

        {/* Create Task Button - Only for Admin or PM */}
        {(role === "admin" || role === "project_manager") && (
          <Button
            size="sm"
            variant="primary"
            onClick={handleOpenCreate}
            disabled={isSubmitting}
          >
            <IconPlus className="w-4 h-4 mr-2" />
            Create Task
          </Button>
        )}
      </div>

      <Separator className="my-2" />

      {/* Task Data Table */}
      <div className="relative flex-1 min-h-[300px]">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-card/80">
            <p className="text-muted-foreground">Loading tasks...</p>
          </div>
        ) : (
          <GenericDataTable
            data={tasks as TaskTableData[]}
            columns={columnsWithActions}
            initialPageSize={5}
            isLoading={loading}
          />
        )}
      </div>

      {/* Task Management Dialog for Create/Edit */}
      <TaskManagementDialog
        open={isDialogOpen}
        setOpen={setIsDialogOpen}
        mode={dialogMode}
        taskToEdit={taskToEdit}
        projectId={projectId}
        isSubmitting={isSubmitting}
        onSubmit={handleCreateOrUpdate}
        role={role}
      />
    </Card>
  );
}
