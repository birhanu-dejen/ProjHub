"use client";
import * as React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

function OverviewStat({
  title,
  value,
  delta,
}: {
  title: string;
  value: React.ReactNode;
  delta?: string;
}) {
  return (
    <div className="flex flex-col">
      <div className="text-xs text-muted-foreground">{title}</div>
      <div className="flex items-baseline gap-2">
        <div className="text-2xl font-semibold">{value}</div>
        {delta && (
          <Badge
            variant={delta.startsWith("+") ? "default" : "secondary"}
            className="text-xs"
          >
            {delta}
          </Badge>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  // sample metrics
  const summary = {
    activeProjects: 18,
    members: 124,
    openTasks: 42,
    completedThisWeek: 12,
  };

  const timeseries = [
    { date: "Jan 1", completed: 1200, inProgress: 1100 },
    { date: "Jan 2", completed: 1400, inProgress: 1300 },
    { date: "Jan 3", completed: 1300, inProgress: 1250 },
    { date: "Jan 4", completed: 1600, inProgress: 1500 },
    { date: "Jan 5", completed: 1800, inProgress: 1750 },
    { date: "Jan 6", completed: 1500, inProgress: 1450 },
    { date: "Jan 7", completed: 1700, inProgress: 1600 },
    { date: "Jan 8", completed: 1900, inProgress: 1850 },
    { date: "Jan 9", completed: 2100, inProgress: 2050 },
    { date: "Jan 10", completed: 2000, inProgress: 1950 },
    { date: "Jan 11", completed: 2200, inProgress: 2150 },
    { date: "Jan 12", completed: 2400, inProgress: 2350 },
    { date: "Jan 13", completed: 2300, inProgress: 2250 },
    { date: "Jan 14", completed: 2500, inProgress: 2450 },
  ];

  // sample pie data
  const pieData = [
    { name: "Todo", value: 18, color: "#ef4444" },
    { name: "In Progress", value: 12, color: "#f59e0b" },
    { name: "Done", value: 10, color: "#10b981" },
  ];

  // Chart configurations (updated to match new keys)
  const lineChartConfig = {
    completed: {
      label: "Completed Tasks",
      color: "#10b981",
    },
    inProgress: {
      label: "In Progress",
      color: "#06b6d4",
    },
  };

  const pieChartConfig = {
    todo: {
      label: "Todo",
      color: "#ef4444",
    },
    progress: {
      label: "In Progress",
      color: "#f59e0b",
    },
    done: {
      label: "Done",
      color: "#10b981",
    },
  };

  return (
    <div className="flex flex-col flex-1 p-1 md:gap-6 gap 2 md:p-6">
      <div className="w-full mx-auto space-y-6 max-w-7xl">
        {/* Top summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-6">
            <OverviewStat
              title="Active Projects"
              value={summary.activeProjects}
            />
          </Card>
          <Card className="p-6">
            <OverviewStat title="Team Members" value={summary.members} />
          </Card>
          <Card className="p-6">
            <OverviewStat title="Open Tasks" value={summary.openTasks} />
          </Card>
          <Card className="p-6">
            <OverviewStat
              title="Completed This Week"
              value={summary.completedThisWeek}
            />
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <div className="flex flex-col gap-3 mb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col">
                <h3 className="text-lg font-semibold">Project Activity</h3>
                <p className="text-sm text-muted-foreground">
                  Task completion and work-in-progress over the last 14 days
                </p>
              </div>
              <Button size="sm" variant="outline">
                Export Data
              </Button>
            </div>

            <div className="h-64">
              <ChartContainer config={lineChartConfig}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={timeseries}
                    // increased bottom margin so x-axis labels don't overflow card
                    margin={{ top: 0, right: 0, left: 0, bottom: 24 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                    />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="completed"
                      stroke={lineChartConfig.completed.color}
                      strokeWidth={2}
                      dot={false}
                      name={lineChartConfig.completed.label}
                    />
                    <Line
                      type="monotone"
                      dataKey="inProgress"
                      stroke={lineChartConfig.inProgress.color}
                      strokeWidth={2}
                      dot={false}
                      name={lineChartConfig.inProgress.label}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex flex-col gap-3 mb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col">
                <h3 className="text-lg font-semibold">Task Distribution</h3>
                <p className="text-sm text-muted-foreground">
                  Current task status overview
                </p>
              </div>
            </div>

            <div className="h-64">
              <ChartContainer config={pieChartConfig}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {pieData.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
