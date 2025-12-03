"use client";

import * as React from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IconPlus } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { ProjectList } from "./ProjectList";
import { ProjectCreateDialog } from "./ProjectCreateDialog";
import { ProjectDetail } from "./ProjectDetail";
import { ProjectTasks } from "./ProjectTasks";
import type {
  Project,
  Role,
  Task,
  PaginatedMeta,
  ProjectsPageProps,
  CreateProjectDto,
} from "../../../types/project";
import { useCreateProjectMutation } from "../services/projectApi";
import { useGetTasksByProjectQuery } from "../services/taskApi"; // 💡 NEW: Import task fetch hook
import { useAppSelector } from "@/redux/hooks";

interface ProjectsPageInternalProps extends ProjectsPageProps {
  initialProjectsData?: Project[];
  initialMeta?: PaginatedMeta;
  isLoadingProjects?: boolean;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

export function ProjectsPage({
  role,
  onCreateProject,
  onDeleteProject,
  initialPageSize = 10,
  initialProjectsData = [],
  initialMeta = {
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    pageSize: initialPageSize,
  },
  isLoadingProjects: isLoadingProjectsProp = false,
  onPageChange,
  onPageSizeChange,
}: ProjectsPageInternalProps) {
  const [page, setPage] = React.useState(initialMeta.currentPage);
  const [pageSize, setPageSize] = React.useState(initialMeta.pageSize);

  const [projects, setProjects] =
    React.useState<Project[]>(initialProjectsData);
  const [meta, setMeta] = React.useState<PaginatedMeta>(initialMeta);
  const [isLoadingProjects, setIsLoadingProjects] = React.useState(
    isLoadingProjectsProp
  );

  const [selected, setSelected] = React.useState<Project | null>(null);

  const [openCreate, setOpenCreate] = React.useState(false);
  const [createName, setCreateName] = React.useState("");
  const [createKey, setCreateKey] = React.useState("PROJ");
  const [createLead, setCreateLead] = React.useState("none");
  const [createDescription, setCreateDescription] = React.useState("");
  const [isCreating, setIsCreating] = React.useState(false);

  const [createProjectApi] = useCreateProjectMutation();
  const { user } = useAppSelector((state) => state.auth);

  // 💡 DYNAMIC TASK FETCHING
  // Use "0" as dummy ID to satisfy RTK query type, but rely on skip
  const {
    data: tasks = [],
    isLoading: isLoadingTasks,
    isFetching: isFetchingTasks,
    refetch: refetchTasks,
  } = useGetTasksByProjectQuery(
    { projectId: selected?.id || "0" },
    { skip: !selected, refetchOnMountOrArgChange: true }
  );

  // Task filters (assignee text + status select)
  const [taskAssigneeQuery, setTaskAssigneeQuery] = React.useState("");
  const [taskStatusFilter, setTaskStatusFilter] = React.useState<
    Task["status"] | "all"
  >("all");

  // 💡 Update internal state when external data/meta changes
  React.useEffect(() => {
    setProjects(initialProjectsData);
    setMeta(initialMeta);
    setIsLoadingProjects(isLoadingProjectsProp);

    // Auto-select first project on list change or keep selected if it exists
    setSelected((prev) => {
      if (prev && initialProjectsData.find((p) => p.id === prev.id))
        return prev;
      return initialProjectsData.length > 0 ? initialProjectsData[0] : null;
    });
  }, [initialProjectsData, initialMeta, isLoadingProjectsProp]);

  async function handleCreateProject(ev?: React.FormEvent) {
    ev?.preventDefault();
    if (!createName.trim()) {
      toast.error("Project name is required");
      return;
    }
    setIsCreating(true);
    try {
      const managerIdToSubmit =
        createLead.trim() === "none" ? undefined : Number(createLead.trim());

      const projectDto: CreateProjectDto = {
        name: createName.trim(),
        description: createDescription.trim(),
        managerId: managerIdToSubmit,
      };

      let created: Project;

      if (onCreateProject) {
        created = await onCreateProject(projectDto);
      } else {
        const response = await createProjectApi(projectDto).unwrap();

        created = {
          id: String(response.id),
          name: response.name,
          description: response.description,
          lead:
            createLead.trim() === "none"
              ? "Unassigned"
              : `ID:${createLead.trim()}`,
          status: "active",
          membersCount: 1,
          tasksCount: 0,
          createdAt: new Date().toISOString(),
        } as Project;
      }

      toast.success(`Project "${created.name}" created`);
      setOpenCreate(false);
      setCreateName("");
      setCreateKey("PROJ");
      setCreateLead("none");
      setCreateDescription("");

      if (onPageChange) onPageChange(1);
      if (onPageSizeChange) onPageSizeChange(pageSize);

      setTimeout(() => {
        setSelected(created);
      }, 600);
    } catch (err: any) {
      console.error(err);
      const errorMessage = err?.data?.message || "Failed to create project";
      toast.error(errorMessage);
    } finally {
      setIsCreating(false);
    }
  }

  async function handleDeleteProject(id: string) {
    if (!confirm("Delete this project? This cannot be undone.")) return;
    try {
      if (onDeleteProject) {
        await onDeleteProject(id);
      } else {
        await new Promise((r) => setTimeout(r, 600));
        setProjects((prev) => prev.filter((p) => p.id !== id));
      }
      toast.success("Project deleted");
      if (selected && selected.id === id) setSelected(null);

      if (onPageChange) onPageChange(1);
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete project");
    }
  }

  function handleRenameProject(id: string, newName: string) {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: newName } : p))
    );
    setSelected((s) => (s && s.id === id ? { ...s, name: newName } : s));
  }

  const handlePageChange = (newPage: number) => {
    if (onPageChange) return onPageChange(newPage);
    setPage(newPage);
  };
  const handlePageSizeChange = (newSize: number) => {
    if (onPageSizeChange) return onPageSizeChange(newSize);
    setPageSize(newSize);
    setPage(1);
  };

  // Apply task filters (assignee + status) before sending to ProjectTasks
  const filteredTasks = React.useMemo(() => {
    const assigneeQuery = taskAssigneeQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesAssignee =
        assigneeQuery === "" ||
        (t.assignee || "").toLowerCase().includes(assigneeQuery);
      const matchesStatus =
        taskStatusFilter === "all" || t.status === taskStatusFilter;
      return matchesAssignee && matchesStatus;
    });
  }, [tasks, taskAssigneeQuery, taskStatusFilter]);

  return (
    <>
      {/* Top-level controls: Create + Task filters */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="primary"
            onClick={() => setOpenCreate(true)}
            disabled={isCreating}
          >
            <IconPlus className="w-4 h-4 mr-2" />
            Create Project
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Input
            placeholder="Search tasks by assignee..."
            value={taskAssigneeQuery}
            onChange={(e) => setTaskAssigneeQuery(e.target.value)}
            className="w-56"
            disabled={!selected}
          />
          <select
            value={taskStatusFilter}
            onChange={(e) =>
              setTaskStatusFilter(e.target.value as Task["status"] | "all")
            }
            className="px-3 py-2 text-sm border rounded-md"
            aria-label="Filter tasks by status"
            disabled={!selected}
          >
            <option value="all">All Tasks</option>
            <option value="todo">To Do</option>
            <option value="inprogress">In Progress</option>
            <option value="done">Completed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
        <ProjectCreateDialog
          open={openCreate}
          setOpen={setOpenCreate}
          isCreating={isCreating}
          handleCreateProject={handleCreateProject}
          createName={createName}
          setCreateName={setCreateName}
          createKey={createKey}
          setCreateKey={setCreateKey}
          createLead={createLead}
          setCreateLead={setCreateLead}
          createDescription={createDescription}
          setCreateDescription={setCreateDescription}
        />

        <ProjectList
          list={projects}
          meta={meta}
          isLoading={isLoadingProjects}
          selected={selected}
          setSelected={setSelected}
          page={page}
          setPage={handlePageChange}
          pageSize={pageSize}
          setPageSize={handlePageSizeChange}
          role={role}
        />

        <div>
          {!selected ? (
            <Card className="p-6 flex items-center justify-center h-[60vh] text-center">
              <div>
                <div className="text-lg font-semibold">Select a project</div>
                <div className="mt-2 text-sm text-muted-foreground">
                  Click a project on the left to view its details and tasks.
                </div>
                <div className="mt-4">
                  <Button
                    onClick={() => setOpenCreate(true)}
                    className="bg-[#ed7b16] text-white"
                  >
                    <IconPlus className="w-4 h-4 mr-2" /> Create project
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              <ProjectDetail
                project={selected}
                role={role}
                onRename={handleRenameProject}
                onDelete={handleDeleteProject}
              />
              <ProjectTasks
                tasks={filteredTasks}
                loading={isLoadingTasks || isFetchingTasks}
                projectId={Number(selected.id)}
                role={role}
                refetchTasks={refetchTasks}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
