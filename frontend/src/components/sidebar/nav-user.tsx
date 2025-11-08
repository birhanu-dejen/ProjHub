"use client";

import React from "react";
import { User, Settings2, MessageCircleQuestion, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UserShape {
  // accept multiple common user shapes so the component is resilient
  name?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  avatar?: string | null;
}

interface NavUserProps {
  user: UserShape;
  // optional callbacks so parent can handle navigation / auth
  onProfile?: () => void;
  onSettings?: () => void;
  onHelp?: () => void;
  onLogout?: () => void;
  // choose where the menu opens (ChatGPT-like bottom menus use "bottom")
  menuSide?: "top" | "bottom";
  className?: string;
}

/**
 * NavUser
 *
 * - Fixes bugs where firstName/lastName were referenced on a `user` object that only had `name`.
 * - Provides robust display name / initials fallback logic (uses `name`, then first/last, then email).
 * - Accepts optional callbacks for menu actions so the consumer controls navigation/auth.
 * - Allows `menuSide` prop to place the dropdown above or below the trigger (use "bottom" for bottom nav).
 */
export function NavUser({
  user,
  onProfile,
  onSettings,
  onHelp,
  onLogout,
  menuSide = "top",
  className = "",
}: NavUserProps) {
  const displayName = React.useMemo(() => {
    if (user.name && user.name.trim()) return user.name;
    const nameFromParts = `${user.firstName ?? ""} ${
      user.lastName ?? ""
    }`.trim();
    if (nameFromParts) return nameFromParts;
    // fallback to email local part
    return user.email.split("@")[0];
  }, [user]);

  const initials = React.useMemo(() => {
    const source = displayName || user.email || "";
    const parts = source.split(/\s+/).filter(Boolean).slice(0, 2); // limit to two initials
    if (parts.length === 0) return source.slice(0, 1).toUpperCase();
    return parts
      .map((p) => p[0])
      .join("")
      .toUpperCase();
  }, [displayName, user.email]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open account menu"
          className={`flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-accent focus:bg-accent focus:outline-none ${className}`}
        >
          <Avatar className="w-8 h-8">
            {user.avatar ? (
              <AvatarImage src={user.avatar} alt={displayName || user.email} />
            ) : (
              <AvatarFallback>{initials}</AvatarFallback>
            )}
          </Avatar>

          <div className="flex flex-col overflow-hidden">
            {/* ALWAYS show full name in trigger */}
            <span className="text-sm font-medium truncate">{displayName}</span>
            <span className="text-xs truncate text-muted-foreground">
              {user.position || ""} {/* optional small info */}
            </span>
          </div>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent side={menuSide} align="start" className="w-56">
        {/* Show email here at the top of the dropdown */}
        <div className="p-2 border-b border-muted-foreground">
          <span className="text-xs truncate text-muted-foreground">
            {user.email}
          </span>
        </div>

        <DropdownMenuGroup>
          <DropdownMenuItem
            asChild
            className="flex items-center gap-2"
            onClick={onProfile}
          >
            <button type="button">
              <User className="inline w-4 h-4" /> Profile
            </button>
          </DropdownMenuItem>

          <DropdownMenuItem
            asChild
            className="flex items-center gap-2"
            onClick={onSettings}
          >
            <button type="button">
              <Settings2 className="inline w-4 h-4" /> Settings
            </button>
          </DropdownMenuItem>

          <DropdownMenuItem
            asChild
            className="flex items-center gap-2"
            onClick={onHelp}
          >
            <button type="button">
              <MessageCircleQuestion className="inline w-4 h-4" /> Help
            </button>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          asChild
          className="flex items-center gap-2"
          onClick={onLogout}
        >
          <button type="button" className="text-destructive">
            <LogOut className="inline w-4 h-4" /> Logout
          </button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
