"use client";

import ThemeToggle from "../navbar/ThemeToggle";

export function NavActions() {
  return (
    <div className="flex items-center gap-4 text-sm sm:gap-6">
      <ThemeToggle />
    </div>
  );
}
