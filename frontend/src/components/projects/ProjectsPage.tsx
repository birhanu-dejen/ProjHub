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
} from "../../../types/project";

export function ProjectsPage({
  role,
  fetchProjects,
  fetchTasks,
  onCreateProject,
  onDeleteProject,
  initialPageSize = 10,
}: ProjectsPageProps) {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(initialPageSize);
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [meta, setMeta] = React.useState<PaginatedMeta>({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    pageSize: initialPageSize,
  });
  const [selected, setSelected] = React.useState<Project | null>(null);
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = React.useState(false);
  const [isLoadingTasks, setIsLoadingTasks] = React.useState(false);

  const [openCreate, setOpenCreate] = React.useState(false);
  const [createName, setCreateName] = React.useState("");
  const [createKey, setCreateKey] = React.useState("");
  const [createLead, setCreateLead] = React.useState("");
  const [createDescription, setCreateDescription] = React.useState("");
  const [isCreating, setIsCreating] = React.useState(false);

  // Task filters (assignee text + status select)
  const [taskAssigneeQuery, setTaskAssigneeQuery] = React.useState("");
  const [taskStatusFilter, setTaskStatusFilter] = React.useState<
    Task["status"] | "all"
  >("all");

  // Default in-memory mock fetchers if none provided
  // NOTE: accept optional role so callers that pass role won't break default implementation
  const defaultFetchProjects = React.useCallback(
    async ({
      page,
      pageSize,
      role: _role,
    }: {
      page: number;
      pageSize: number;
      role?: Role;
    }) => {
      const mocked: Project[] = Array.from({ length: 23 }).map((_, i) => {
        const n = i + 1;
        return {
          id: String(n),
          name: `Project ${n}`,
          key: `P${100 + n}`,
          description: `Description for project ${n}`,
          lead: ["Sofie", "Raj", "Marta", "Alex"][n % 4],
          status: n % 7 === 0 ? "archived" : "active",
          membersCount: 3 + (n % 6),
          tasksCount: 1 + (n % 5),
          createdAt: new Date(Date.now() - n * 86400000).toISOString(),
        } as Project;
      });

      const totalItems = mocked.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
      const start = (page - 1) * pageSize;
      const data = mocked.slice(start, start + pageSize);

      await new Promise((r) => setTimeout(r, 350));
      return {
        data,
        meta: { totalItems, totalPages, currentPage: page, pageSize },
      };
    },
    []
  );

  const defaultFetchTasks = React.useCallback(async (projectId: string) => {
    const tcount = (Number(projectId) % 5) + 1;
    const data: Task[] = Array.from({ length: tcount }).map((_, i) => ({
      id: `${projectId}-t-${i + 1}`,
      title: `Task ${i + 1} for project ${projectId}`,
      assignee: ["Ada", "Ben", "Caro", "Dan"][i % 4],
      status: ["todo", "inprogress", "done"][i % 3] as Task["status"],
      dueDate:
        i % 2 === 0
          ? new Date(Date.now() + (i + 1) * 86400000).toISOString()
          : null,
    }));
    await new Promise((r) => setTimeout(r, 250));
    return data;
  }, []);

  const _fetchProjects = fetchProjects ?? defaultFetchProjects;
  const _fetchTasks = fetchTasks ?? defaultFetchTasks;

  // load projects (page)
  React.useEffect(() => {
    let mounted = true;
    setIsLoadingProjects(true);
    // pass role along if fetchProjects expects it; default accepts it as optional
    _fetchProjects({ page, pageSize, role })
      .then((res) => {
        if (!mounted) return;
        setProjects(res.data);
        setMeta(res.meta);
        // auto-select first project on list change
        setSelected((prev) => {
          if (prev && res.data.find((p) => p.id === prev.id)) return prev;
          return res.data.length > 0 ? res.data[0] : null;
        });
      })
      .catch((err) => {
        console.error("Failed to fetch projects", err);
        toast.error("Failed to load projects");
      })
      .finally(() => mounted && setIsLoadingProjects(false));
    return () => {
      mounted = false;
    };
  }, [page, pageSize, _fetchProjects, role]);

  // load tasks for selected project
  React.useEffect(() => {
    if (!selected) {
      setTasks([]);
      return;
    }
    let mounted = true;
    setIsLoadingTasks(true);
    _fetchTasks(selected.id)
      .then((res) => {
        if (!mounted) return;
        setTasks(res);
      })
      .catch((err) => {
        console.error("Failed to fetch tasks", err);
        toast.error("Failed to load tasks");
      })
      .finally(() => mounted && setIsLoadingTasks(false));
    return () => {
      mounted = false;
    };
  }, [selected, _fetchTasks]);

  async function handleCreateProject(ev?: React.FormEvent) {
    ev?.preventDefault();
    if (!createName.trim()) {
      toast.error("Project name is required");
      return;
    }
    setIsCreating(true);
    try {
      const created = onCreateProject
        ? await onCreateProject({
            name: createName.trim(),
            key: createKey.trim(),
            description: createDescription.trim(),
            lead: createLead.trim(),
          })
        : ({
            id: String(Date.now()),
            name: createName.trim(),
            key:
              createKey.trim() || `P${Math.floor(Math.random() * 900 + 100)}`,
            description: createDescription.trim(),
            lead: createLead.trim() || undefined,
            status: "active",
            membersCount: 1,
            tasksCount: 0,
            createdAt: new Date().toISOString(),
          } as Project);

      toast.success(`Project "${created.name}" created`);
      setOpenCreate(false);
      setCreateName("");
      setCreateKey("");
      setCreateDescription("");
      setCreateLead("");
      setPage(1);
      setTimeout(() => {
        setSelected(created);
      }, 600);
    } catch (err) {
      console.error(err);
      toast.error("Failed to create project");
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
      }
      toast.success("Project deleted");
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (selected && selected.id === id) setSelected(null);
      setTimeout(() => setPage(1), 300);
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
            className="bg-[#ed7b16] hover:bg-[#e95e08] text-white"
            onClick={() => setOpenCreate(true)}
          >
            <IconPlus className="w-4 h-4 mr-2" />
            Create
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Input
            placeholder="Search tasks by assignee..."
            value={taskAssigneeQuery}
            onChange={(e) => setTaskAssigneeQuery(e.target.value)}
            className="w-56"
          />
          <select
            value={taskStatusFilter}
            onChange={(e) =>
              setTaskStatusFilter(e.target.value as Task["status"] | "all")
            }
            className="px-3 py-2 text-sm border rounded-md"
            aria-label="Filter tasks by status"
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
          setPage={setPage}
          pageSize={pageSize}
          setPageSize={setPageSize}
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
              {/* pass filteredTasks and loading */}
              <ProjectTasks tasks={filteredTasks} loading={isLoadingTasks} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
