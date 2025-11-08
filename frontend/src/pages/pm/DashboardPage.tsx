"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

type Task = {
  id: string;
  title: string;
  assignee?: string;
  status: "Todo" | "In Progress" | "Done";
  priority?: "Low" | "Medium" | "High";
  updatedAt?: string;
};

const initialTasks: Task[] = [
  {
    id: "T-1",
    title: "User onboarding flows",
    assignee: "Alice",
    status: "In Progress",
    priority: "High",
    updatedAt: "2025-11-07",
  },
  {
    id: "T-2",
    title: "Payments API",
    assignee: "Bob",
    status: "Todo",
    priority: "High",
    updatedAt: "2025-11-06",
  },
  {
    id: "T-3",
    title: "Mobile layout fixes",
    assignee: "Eve",
    status: "Done",
    priority: "Medium",
    updatedAt: "2025-11-05",
  },
];

const timeseries = Array.from({ length: 14 }).map((_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (13 - i));
  return {
    date: date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
    completed: Math.round(Math.random() * 8),
    inProgress: Math.round(Math.random() * 6),
  };
});

export default function ProjectManagerDashboard() {
  const [tasks, setTasks] = React.useState<Task[]>(initialTasks);
  const [filter, setFilter] = React.useState<
    "all" | "todo" | "inprogress" | "done"
  >("all");
  const [search, setSearch] = React.useState("");
  const [newTask, setNewTask] = React.useState("");

  const filtered = React.useMemo(
    () =>
      tasks.filter((t) => {
        if (filter === "todo" && t.status !== "Todo") return false;
        if (filter === "inprogress" && t.status !== "In Progress") return false;
        if (filter === "done" && t.status !== "Done") return false;
        if (
          search &&
          !`${t.title} ${t.assignee ?? ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
        )
          return false;
        return true;
      }),
    [tasks, filter, search]
  );

  function addTask() {
    if (!newTask.trim()) return;
    setTasks((prev) => [
      {
        id: `T-${Date.now()}`,
        title: newTask.trim(),
        status: "Todo",
        priority: "Medium",
        updatedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setNewTask("");
  }

  function moveTo(id: string, status: Task["status"]) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Project Manager</h1>
          <p className="text-sm text-muted-foreground">
            Project-level view: backlog, sprints, assignments and velocity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select onValueChange={(v) => setFilter(v as any)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="todo">Todo</SelectItem>
              <SelectItem value="inprogress">In Progress</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Input
                placeholder="Quick add task..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
              />
              <Button onClick={addTask}>Add</Button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {["Todo", "In Progress", "Done"].map((column) => (
                <div
                  key={column}
                  className="bg-card p-3 rounded-md min-h-[180px]"
                >
                  <h4 className="mb-2 text-sm font-medium">{column}</h4>
                  <div className="flex flex-col gap-2">
                    {filtered
                      .filter((t) => t.status === column)
                      .map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between p-2 rounded-md bg-background"
                        >
                          <div>
                            <div className="text-sm font-medium">{t.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {t.assignee} • {t.updatedAt}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge>{t.priority}</Badge>
                            {column !== "Done" && (
                              <Button
                                size="xs"
                                onClick={() =>
                                  moveTo(
                                    t.id,
                                    column === "Todo" ? "In Progress" : "Done"
                                  )
                                }
                              >
                                Next
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="mb-2 text-lg font-semibold">Velocity</h3>
            <p className="mb-3 text-sm text-muted-foreground">
              Completed vs In-progress over the last period
            </p>
            <div className="h-48">
              <ChartContainer
                config={{
                  completed: { label: "Completed", color: "#10b981" },
                  inProgress: { label: "In Progress", color: "#f59e0b" },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeseries}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.6} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                    />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} />
                    <RechartsTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="completed"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                      name="Completed"
                    />
                    <Line
                      type="monotone"
                      dataKey="inProgress"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      dot={false}
                      name="In Progress"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <h4 className="text-sm font-semibold">Sprint Summary</h4>
            <div className="mt-2 text-sm text-muted-foreground">
              Sprint: Sprint 12 • 10d remaining
            </div>
            <div className="flex flex-col gap-2 mt-4">
              <div className="flex items-center justify-between">
                <div className="text-sm">Planned</div>
                <div className="font-medium">24</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm">Completed</div>
                <div className="font-medium">12</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm">Remaining</div>
                <div className="font-medium">12</div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h4 className="text-sm font-semibold">Team</h4>
            <div className="mt-3 text-sm text-muted-foreground">
              Quick actions for team management
            </div>
            <div className="flex flex-col gap-2 mt-4">
              <Button onClick={() => alert("Open assign flow")}>
                Reassign Tasks
              </Button>
              <Button
                variant="outline"
                onClick={() => alert("Open capacity planning")}
              >
                Capacity Planner
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
