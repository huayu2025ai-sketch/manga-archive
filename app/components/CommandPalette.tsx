"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Search, Library, Grid3X3, List, BookOpen, Command, Plus } from "lucide-react";
import { Series, ViewMode } from "@/app/types";
import { cn } from "@/lib/utils";

interface CommandPaletteProps {
  series: Series[];
  currentMode: ViewMode;
  onChangeMode: (mode: ViewMode) => void;
  onSelectSeries: (series: Series) => void;
  onAdd?: () => void;
}

type ActionItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  mode: ViewMode | "add";
};

export function CommandPalette({
  series,
  currentMode,
  onChangeMode,
  onSelectSeries,
  onAdd,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Toggle on Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const actions: ActionItem[] = [
    ...(onAdd
      ? [
          {
            id: "add-series",
            label: "添加作品",
            icon: <Plus className="h-4 w-4" />,
            mode: "add" as const,
          },
        ]
      : []),
    {
      id: "view-spine",
      label: "切换至书脊视图",
      icon: <Library className="h-4 w-4" />,
      mode: "spine",
    },
    {
      id: "view-cover",
      label: "切换至封面视图",
      icon: <Grid3X3 className="h-4 w-4" />,
      mode: "cover",
    },
    {
      id: "view-audit",
      label: "切换至审计视图",
      icon: <List className="h-4 w-4" />,
      mode: "audit",
    },
  ];

  const filteredSeries = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return series.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.publisher.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [query, series]);

  const filteredActions = useMemo(() => {
    if (!query.trim()) return actions;
    const q = query.toLowerCase();
    return actions.filter((a) => a.label.toLowerCase().includes(q));
  }, [query, actions]);

  const totalResults = filteredSeries.length + filteredActions.length;

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1 >= totalResults ? 0 : prev + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev - 1 < 0 ? Math.max(0, totalResults - 1) : prev - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredSeries.length > 0 && selectedIndex < filteredSeries.length) {
          onSelectSeries(filteredSeries[selectedIndex]);
          setOpen(false);
        } else {
          const actionIndex = selectedIndex - filteredSeries.length;
          const action = filteredActions[actionIndex];
          if (action) {
            if (action.mode === "add" && onAdd) {
              onAdd();
              setOpen(false);
            } else {
              onChangeMode(action.mode as ViewMode);
              setOpen(false);
            }
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, selectedIndex, filteredSeries, filteredActions, totalResults, onSelectSeries, onChangeMode]);

  // Keep selection in bounds when results change
  useEffect(() => {
    if (selectedIndex >= totalResults) {
      setSelectedIndex(Math.max(0, totalResults - 1));
    }
  }, [totalResults, selectedIndex]);

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    if (el) {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const handleBackdropClick = useCallback(() => {
    setOpen(false);
  }, []);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm transition-opacity"
        onClick={handleBackdropClick}
      />

      {/* Modal */}
      <div className="fixed left-1/2 top-[10%] z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-xl bg-paper-50 shadow-2xl ring-1 ring-paper-200">
        {/* Input */}
        <div className="flex items-center gap-3 border-b border-paper-200 px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-paper-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="搜索作品、作者、标签，或切换视图..."
            className="flex-1 bg-transparent text-base text-paper-900 placeholder:text-paper-400 focus:outline-none"
          />
          <kbd className="hidden rounded bg-paper-200 px-1.5 py-0.5 text-[10px] font-mono text-paper-500 sm:inline">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[60vh] overflow-y-auto px-2 py-2">
          {query.trim() === "" && (
            <div className="px-3 py-6 text-center text-sm text-paper-400">
              <Command className="mx-auto mb-2 h-5 w-5" />
              输入关键词搜索作品，或使用下方快捷键切换视图
            </div>
          )}

          {/* Actions */}
          {filteredActions.length > 0 && (
            <div className="mb-1">
              <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-paper-400">
                操作
              </div>
              {filteredActions.map((action, i) => {
                const globalIndex = filteredSeries.length + i;
                const active = globalIndex === selectedIndex;
                return (
                  <button
                    key={action.id}
                    data-index={globalIndex}
                    onClick={() => {
                      if (action.mode === "add" && onAdd) {
                        onAdd();
                        setOpen(false);
                      } else {
                        onChangeMode(action.mode as ViewMode);
                        setOpen(false);
                      }
                    }}
                    onMouseEnter={() => setSelectedIndex(globalIndex)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      active ? "bg-paper-200 text-paper-900" : "text-paper-600 hover:bg-paper-100"
                    )}
                  >
                    <span className="text-paper-400">{action.icon}</span>
                    <span className="flex-1">{action.label}</span>
                    {action.mode !== "add" && currentMode === action.mode && (
                      <span className="text-[10px] text-paper-400">当前</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Series */}
          {filteredSeries.length > 0 && (
            <div className="mb-1">
              <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-paper-400">
                作品
              </div>
              {filteredSeries.map((s, i) => {
                const active = i === selectedIndex;
                return (
                  <button
                    key={s.id}
                    data-index={i}
                    onClick={() => {
                      onSelectSeries(s);
                      setOpen(false);
                    }}
                    onMouseEnter={() => setSelectedIndex(i)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      active ? "bg-paper-200 text-paper-900" : "text-paper-600 hover:bg-paper-100"
                    )}
                  >
                    <BookOpen className="h-4 w-4 shrink-0 text-paper-400" />
                    <div className="flex flex-1 items-center gap-2 overflow-hidden">
                      <span className="truncate font-medium">{s.title}</span>
                      <span className="hidden shrink-0 text-xs text-paper-400 sm:inline">
                        {s.author}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs text-paper-400">
                      {s.acquiredVolumes}/{s.totalVolumes}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {query.trim() !== "" && totalResults === 0 && (
            <div className="px-3 py-6 text-center text-sm text-paper-400">
              未找到与 "{query}" 相关的结果
            </div>
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-paper-200 px-4 py-2 text-[10px] text-paper-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded bg-paper-200 px-1 font-mono">↑↓</kbd>
              <span>选择</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded bg-paper-200 px-1 font-mono">↵</kbd>
              <span>确认</span>
            </span>
          </div>
          <span className="flex items-center gap-1">
            <kbd className="rounded bg-paper-200 px-1 font-mono">⌘K</kbd>
            <span>打开</span>
          </span>
        </div>
      </div>
    </>
  );
}
