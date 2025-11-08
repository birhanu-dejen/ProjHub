"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type MyTask = {
  id: string;
  title: string;
  status: "Todo" | "In Progress" | "Done";
  due?: string;
  project?: string;
};

const myTasksInitial: MyTask[] = [
  {
    id: "M-1",
    title: "Complete onboarding checklist",
    status: "In Progress",
    due: "2025-11-10",
    project: "Platform",
  },
  {
    id: "M-2",
    title: "Review PR #234",
    status: "Todo",
    due: "2025-11-09",
    project: "API",
  },
  {
    id: "M-3",
    title: "Update profile docs",
    status: "Done",
    due: "2025-11-05",
    project: "Docs",
  },
];

export default function EmployeeDashboard() {
  const [tasks, setTasks] = React.useState<MyTask[]>(myTasksInitial);
  const [query, setQuery] = React.useState("");
  const [timeEntry, setTimeEntry] = React.useState("");

  const filtered = tasks.filter(
    (t) =>
      !query ||
      `${t.title} ${t.project}`.toLowerCase().includes(query.toLowerCase())
  );

  function toggleDone(id: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "Done" ? "Todo" : "Done" }
          : t
      )
    );
  }

  function addTime() {
    if (!timeEntry) return alert("Enter hours worked");
    alert(`Submitted ${timeEntry}h`);
    setTimeEntry("");
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Work</h1>
          <p className="text-sm text-muted-foreground">
            Personal tasks, timesheets and quick updates.
          </p>
        </div>
        <div>
          <Button onClick={() => alert("Open profile")}>Profile</Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Input
                placeholder="Search your tasks..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-3">
              {filtered.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-3 rounded-md bg-background"
                >
                  <div>
                    <div className="text-sm font-medium">{t.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.project} • due {t.due}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{t.status}</Badge>
                    <Button size="sm" onClick={() => toggleDone(t.id)}>
                      {t.status === "Done" ? "Reopen" : "Complete"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="text-lg font-semibold">Daily Summary</h3>
            <p className="text-sm text-muted-foreground">
              Quick summary of your items
            </p>
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="p-3 text-center rounded-md bg-card">
                <div className="text-xs text-muted-foreground">Open</div>
                <div className="text-xl font-semibold">
                  {tasks.filter((t) => t.status !== "Done").length}
                </div>
              </div>
              <div className="p-3 text-center rounded-md bg-card">
                <div className="text-xs text-muted-foreground">Completed</div>
                <div className="text-xl font-semibold">
                  {tasks.filter((t) => t.status === "Done").length}
                </div>
              </div>
              <div className="p-3 text-center rounded-md bg-card">
                <div className="text-xs text-muted-foreground">Projects</div>
                <div className="text-xl font-semibold">
                  {Array.from(new Set(tasks.map((t) => t.project))).length}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <h4 className="text-sm font-semibold">Timesheet</h4>
            <div className="flex gap-2 mt-3">
              <Input
                placeholder="Hours"
                value={timeEntry}
                onChange={(e) => setTimeEntry(e.target.value)}
              />
              <Button onClick={addTime}>Submit</Button>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              Tip: track hours per task in the task details view.
            </div>
          </Card>

          <Card className="p-4">
            <h4 className="text-sm font-semibold">Quick Links</h4>
            <div className="flex flex-col gap-2 mt-3">
              <Button variant="ghost" onClick={() => alert("Open tasks")}>
                My Tasks
              </Button>
              <Button variant="ghost" onClick={() => alert("Open docs")}>
                Documentation
              </Button>
              <Button variant="ghost" onClick={() => alert("Request time off")}>
                Request Time Off
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
