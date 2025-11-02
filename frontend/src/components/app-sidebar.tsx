"use client";

import * as React from "react";
import {
  AudioWaveform,
  Blocks,
  Calendar,
  Command,
  Home,
  Inbox,
  MessageCircleQuestion,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  Users,
  BarChart3,
  Folder,
  CheckSquare,
  Shield,
  Target,
  Briefcase,
  UserCheck,
  PieChart,
} from "lucide-react";

import { NavFavorites } from "@/components/nav-favorites";
import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavWorkspaces } from "@/components/nav-workspaces";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useAuth } from "../hooks/use-auth";

// Role-based navigation data
const getRoleBasedData = (role: string) => {
  // Common items for all roles
  const commonMain = [
    {
      title: "Search",
      url: "#",
      icon: Search,
    },
    {
      title: "Ask AI",
      url: "#",
      icon: Sparkles,
    },
    {
      title: "Home",
      url: "/dashboard",
      icon: Home,
      isActive: true,
    },
  ];

  const commonSecondary = [
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
    },
    {
      title: "Help",
      url: "#",
      icon: MessageCircleQuestion,
    },
  ];

  // Role-specific navigation
  const roleNav = {
    admin: {
      navMain: [
        ...commonMain,
        {
          title: "User Management",
          url: "/admin/users",
          icon: Users,
          badge: "5",
        },
        {
          title: "Analytics",
          url: "/admin/analytics",
          icon: BarChart3,
        },
        {
          title: "System",
          url: "/admin/system",
          icon: Shield,
        },
      ],
      navSecondary: [
        ...commonSecondary,
        {
          title: "Audit Log",
          url: "/admin/audit",
          icon: PieChart,
        },
      ],
    },
    project_manager: {
      navMain: [
        ...commonMain,
        {
          title: "Projects",
          url: "/manager/projects",
          icon: Folder,
          badge: "12",
        },
        {
          title: "Team",
          url: "/manager/team",
          icon: Users,
        },
        {
          title: "Calendar",
          url: "/manager/calendar",
          icon: Calendar,
        },
        {
          title: "Tasks",
          url: "/manager/tasks",
          icon: CheckSquare,
          badge: "24",
        },
      ],
      navSecondary: [
        ...commonSecondary,
        {
          title: "Reports",
          url: "/manager/reports",
          icon: BarChart3,
        },
      ],
    },
    employee: {
      navMain: [
        ...commonMain,
        {
          title: "My Tasks",
          url: "/employee/tasks",
          icon: CheckSquare,
          badge: "7",
        },
        {
          title: "Projects",
          url: "/employee/projects",
          icon: Folder,
        },
      ],
      navSecondary: commonSecondary,
    },
  };

  // Get role-specific data or default to employee
  const roleData = roleNav[role as keyof typeof roleNav] || roleNav.employee;

  return {
    teams: [
      {
        name: "Acme Inc",
        logo: Command,
        plan: "Enterprise",
      },
      {
        name: "Acme Corp.",
        logo: AudioWaveform,
        plan: "Startup",
      },
    ],
    navMain: roleData.navMain,
    navSecondary: roleData.navSecondary,
    favorites: getRoleBasedFavorites(role),
    workspaces: getRoleBasedWorkspaces(role),
  };
};

// Role-based favorites
const getRoleBasedFavorites = (role: string) => {
  const baseFavorites = [
    {
      name: "Project Management & Task Tracking",
      url: "#",
      emoji: "📊",
    },
  ];

  const roleFavorites = {
    admin: [
      ...baseFavorites,
      {
        name: "User Analytics Dashboard",
        url: "#",
        emoji: "👥",
      },
      {
        name: "System Health Monitor",
        url: "#",
        emoji: "🖥️",
      },
      {
        name: "Security & Permissions",
        url: "#",
        emoji: "🔒",
      },
    ],
    project_manager: [
      ...baseFavorites,
      {
        name: "Project Timeline View",
        url: "#",
        emoji: "📅",
      },
      {
        name: "Team Performance Metrics",
        url: "#",
        emoji: "📈",
      },
      {
        name: "Budget Tracking",
        url: "#",
        emoji: "💰",
      },
    ],
    employee: [
      ...baseFavorites,
      {
        name: "My Task Board",
        url: "#",
        emoji: "✅",
      },
      {
        name: "Personal Goals",
        url: "#",
        emoji: "🎯",
      },
      {
        name: "Time Tracking",
        url: "#",
        emoji: "⏱️",
      },
    ],
  };

  return (
    roleFavorites[role as keyof typeof roleFavorites] || roleFavorites.employee
  );
};

// Role-based workspaces
const getRoleBasedWorkspaces = (role: string) => {
  const baseWorkspaces = [
    {
      name: "Professional Development",
      emoji: "💼",
      pages: [
        {
          name: "Career Objectives & Milestones",
          url: "#",
          emoji: "🎯",
        },
      ],
    },
  ];

  const roleWorkspaces = {
    admin: [
      {
        name: "Administration",
        emoji: "🛡️",
        pages: [
          {
            name: "User Management Console",
            url: "#",
            emoji: "👥",
          },
          {
            name: "System Configuration",
            url: "#",
            emoji: "⚙️",
          },
          {
            name: "Security Dashboard",
            url: "#",
            emoji: "🔐",
          },
        ],
      },
      {
        name: "Analytics & Reports",
        emoji: "📊",
        pages: [
          {
            name: "Platform Analytics",
            url: "#",
            emoji: "📈",
          },
          {
            name: "Usage Statistics",
            url: "#",
            emoji: "🔢",
          },
        ],
      },
      ...baseWorkspaces,
    ],
    project_manager: [
      {
        name: "Project Management",
        emoji: "📋",
        pages: [
          {
            name: "Active Projects",
            url: "#",
            emoji: "🚀",
          },
          {
            name: "Resource Allocation",
            url: "#",
            emoji: "👨‍💼",
          },
          {
            name: "Budget Overview",
            url: "#",
            emoji: "💰",
          },
        ],
      },
      {
        name: "Team Coordination",
        emoji: "🤝",
        pages: [
          {
            name: "Team Performance",
            url: "#",
            emoji: "📈",
          },
          {
            name: "Task Assignments",
            url: "#",
            emoji: "📝",
          },
        ],
      },
      ...baseWorkspaces,
    ],
    employee: [
      {
        name: "My Work",
        emoji: "💻",
        pages: [
          {
            name: "Current Tasks",
            url: "#",
            emoji: "✅",
          },
          {
            name: "Project Contributions",
            url: "#",
            emoji: "🤝",
          },
          {
            name: "Time Tracking",
            url: "#",
            emoji: "⏰",
          },
        ],
      },
      {
        name: "Personal Goals",
        emoji: "🎯",
        pages: [
          {
            name: "Skill Development",
            url: "#",
            emoji: "🧠",
          },
          {
            name: "Performance Reviews",
            url: "#",
            emoji: "📊",
          },
        ],
      },
      ...baseWorkspaces,
    ],
  };

  return (
    roleWorkspaces[role as keyof typeof roleWorkspaces] ||
    roleWorkspaces.employee
  );
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth(); // Get user from auth context
  const data = getRoleBasedData(user?.role);

  return (
    <Sidebar className="border-r-0" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
        <NavMain items={data.navMain} />
      </SidebarHeader>
      <SidebarContent>
        <NavFavorites favorites={data.favorites} />
        <NavWorkspaces workspaces={data.workspaces} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
