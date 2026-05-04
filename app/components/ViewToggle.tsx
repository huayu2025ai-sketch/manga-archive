"use client";

import { Library, Grid3X3, List } from "lucide-react";
import { ViewMode } from "@/app/types";
import { cn } from "@/lib/utils";

interface ViewToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewToggle({ mode, onChange }: ViewToggleProps) {
  return (
    <div className="inline-flex items-center rounded-lg bg-paper-200 p-1">
      <button
        onClick={() => onChange("spine")}
        className={cn(
          "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200",
          mode === "spine"
            ? "bg-paper-50 text-paper-900 shadow-sm"
            : "text-paper-500 hover:text-paper-700"
        )}
        aria-pressed={mode === "spine"}
      >
        <Library className="h-4 w-4" />
        <span className="hidden sm:inline">书脊</span>
      </button>
      <button
        onClick={() => onChange("cover")}
        className={cn(
          "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200",
          mode === "cover"
            ? "bg-paper-50 text-paper-900 shadow-sm"
            : "text-paper-500 hover:text-paper-700"
        )}
        aria-pressed={mode === "cover"}
      >
        <Grid3X3 className="h-4 w-4" />
        <span className="hidden sm:inline">封面</span>
      </button>
      <button
        onClick={() => onChange("audit")}
        className={cn(
          "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200",
          mode === "audit"
            ? "bg-paper-50 text-paper-900 shadow-sm"
            : "text-paper-500 hover:text-paper-700"
        )}
        aria-pressed={mode === "audit"}
      >
        <List className="h-4 w-4" />
        <span className="hidden sm:inline">审计</span>
      </button>
    </div>
  );
}
