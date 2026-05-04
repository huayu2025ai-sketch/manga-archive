"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { BookOpen, Plus, LogOut, User } from "lucide-react";
import { ThemeToggle } from "@/app/components/ThemeToggle";
import { LandingPage } from "@/app/components/LandingPage";
import { ViewMode, CoverSize, Series, SortState } from "@/app/types";
import { mockSeries as initialSeries } from "@/app/data/mock";
import { fetchSeries, updateSeries, createSeries, deleteSeries } from "@/app/lib/api";
import { ViewToggle } from "@/app/components/ViewToggle";
import { SpineMode } from "@/app/components/SpineMode";
import { CoverWall } from "@/app/components/CoverWall";
import { AuditMode } from "@/app/components/AuditMode";
import { DetailPanel } from "@/app/components/DetailPanel";
import { CommandPalette } from "@/app/components/CommandPalette";
import { AddSeriesModal } from "@/app/components/AddSeriesModal";
import { AuthModal } from "@/app/components/AuthModal";
import { ImportModal } from "@/app/components/ImportModal";
import { useAuth } from "@/app/hooks/useAuth";
import { useToast } from "@/app/hooks/useToast";
import { ToastContainer } from "@/app/components/Toast";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const [seriesList, setSeriesList] = useState<Series[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("spine");
  const [coverSize, setCoverSize] = useState<CoverSize>("large");
  const [sort, setSort] = useState<SortState>({ key: "title", dir: "asc" });
  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);
  const { toasts, add: addToast, remove: removeToast } = useToast();

  // Load from Supabase when auth state changes; fallback to mock only if Supabase is not configured
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchSeries().then((data) => {
      if (cancelled) return;
      if (data !== null) {
        // Supabase is configured: use its data (even if empty)
        setSeriesList(data);
      } else {
        // Supabase not configured: fallback to mock
        setSeriesList(initialSeries);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const handleSelect = useCallback((series: Series) => {
    setSelectedSeries(series);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedSeries(null);
  }, []);

  // Optimistic update: instantly patch local state, then sync to Supabase
  const handleUpdateSeries = useCallback(async (updated: Series) => {
    setSeriesList((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    setSelectedSeries(updated);

    // Async sync to Supabase (fire-and-forget with error logging)
    const { id, ...patch } = updated;
    const result = await updateSeries(id, patch);
    if (result) {
      addToast(`《${updated.title}》状态已更新`, "success");
    } else {
      addToast(`《${updated.title}》同步失败`, "error");
    }
  }, [addToast]);

  const handleAddSeries = useCallback(async (series: Series) => {
    // Optimistic: add to local state immediately
    setSeriesList((prev) => [...prev, series]);
    addToast(`《${series.title}》已录入`, "success");
    // Async sync to Supabase
    const { id, ...payload } = series;
    const created = await createSeries(payload);
    if (created) {
      // Replace optimistic object with server-confirmed data (preserves correct id & all fields)
      setSeriesList((prev) =>
        prev.map((s) => (s.id === series.id ? created : s))
      );
    }
  }, [addToast]);

  const handleImportSeries = useCallback(
    async (list: Series[]) => {
      setSeriesList((prev) => [...prev, ...list]);
      addToast(`成功导入 ${list.length} 部作品`, "success");
      for (const series of list) {
        const { id, ...payload } = series;
        const created = await createSeries(payload);
        if (created) {
          setSeriesList((prev) =>
            prev.map((s) => (s.id === series.id ? created : s))
          );
        }
      }
    },
    [addToast]
  );

  const handleDeleteSeries = useCallback(
    async (id: string) => {
      const target = seriesList.find((s) => s.id === id);
      setSeriesList((prev) => prev.filter((s) => s.id !== id));
      setSelectedSeries((prev) => (prev?.id === id ? null : prev));
      addToast(target ? `《${target.title}》已删除` : "已删除", "success");
      const ok = await deleteSeries(id);
      if (!ok) {
        addToast("删除同步失败", "error");
      }
    },
    [seriesList, addToast]
  );

  const sortedSeries = useMemo(() => {
    const list = [...seriesList];
    list.sort((a, b) => {
      let comparison = 0;
      switch (sort.key) {
        case "title":
          comparison = a.title.localeCompare(b.title, "zh-Hans-CN");
          break;
        case "author":
          comparison = a.author.localeCompare(b.author, "zh-Hans-CN");
          break;
        case "totalVolumes":
          comparison = a.totalVolumes - b.totalVolumes;
          break;
        case "totalCost":
          comparison = (a.totalCost || 0) - (b.totalCost || 0);
          break;
      }
      return sort.dir === "asc" ? comparison : -comparison;
    });
    return list;
  }, [seriesList, sort]);

  const mainApp = (
    <div className="flex h-screen flex-col bg-paper-100">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-paper-200 bg-paper-50 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <BookOpen className="h-6 w-6 text-paper-800" strokeWidth={1.5} />
          <div>
            <h1 className="text-base font-bold tracking-tight text-paper-900">
              MangaArchive
            </h1>
            <p className="text-xs text-paper-500">
              {seriesList.length} 部作品 ·{" "}
              {seriesList.reduce((acc, s) => acc + s.acquiredVolumes, 0)} 卷馆藏
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-1.5 rounded-md bg-paper-800 px-3 py-1.5 text-xs font-medium text-paper-50 transition-colors hover:bg-paper-900"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">录入</span>
          </button>
          {viewMode === "cover" && (
            <div className="inline-flex items-center rounded-lg bg-paper-200 p-1">
              {(["large", "medium", "small"] as CoverSize[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setCoverSize(s)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs font-medium transition-all duration-200",
                    coverSize === s
                      ? "bg-paper-50 text-paper-900 shadow-sm"
                      : "text-paper-500 hover:text-paper-700"
                  )}
                  aria-pressed={coverSize === s}
                >
                  {s === "large" ? "大" : s === "medium" ? "中" : "小"}
                </button>
              ))}
            </div>
          )}
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <ThemeToggle />
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-paper-600 md:inline">
                {user.email}
              </span>
              <button
                onClick={signOut}
                className="rounded-md p-1.5 text-paper-500 transition-colors hover:bg-paper-200 hover:text-paper-900"
                title="退出"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthOpen(true)}
              className="flex items-center gap-1.5 rounded-md bg-paper-200 px-3 py-1.5 text-xs font-medium text-paper-700 transition-colors hover:bg-paper-300"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">登录</span>
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-paper-300 border-t-paper-800" />
          </div>
        ) : (
          <>
            {viewMode === "spine" && (
              <SpineMode series={sortedSeries} onSelect={handleSelect} />
            )}
            {viewMode === "cover" && (
              <CoverWall
                series={sortedSeries}
                onSelect={handleSelect}
                coverSize={coverSize}
              />
            )}
            {viewMode === "audit" && (
              <AuditMode
                series={sortedSeries}
                onSelect={handleSelect}
                onImport={() => setImportOpen(true)}
                onDelete={handleDeleteSeries}
                sort={sort}
                onSortChange={setSort}
              />
            )}
          </>
        )}
      </main>

      {/* Detail Panel */}
      <DetailPanel
        series={selectedSeries}
        onClose={handleClose}
        onUpdate={handleUpdateSeries}
        onDelete={handleDeleteSeries}
      />

      {/* Command Palette */}
      <CommandPalette
        series={sortedSeries}
        currentMode={viewMode}
        onChangeMode={setViewMode}
        onSelectSeries={(s) => {
          setSelectedSeries(s);
        }}
        onAdd={() => setAddOpen(true)}
      />

      {/* Add Series Modal */}
      <AddSeriesModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={handleAddSeries}
      />

      {/* Import Modal */}
      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImportSeries}
      />

      {/* Auth Modal */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSignIn={async (email, password) => {
          await signIn(email, password);
          addToast("欢迎回来", "success");
        }}
        onSignUp={async (email, password) => {
          await signUp(email, password);
          addToast("注册成功，请查收验证邮件", "info");
        }}
      />

      {/* Toast */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );

  // During SSR / before hydration: show landing page as default (avoids flash of wrong content)
  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center bg-paper-50">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-paper-300 border-t-paper-800" />
      </div>
    );
  }

  // Unauthenticated: show immersive landing page
  if (!authLoading && !user) {
    return (
      <LandingPage
        onSignIn={async (email, password) => {
          await signIn(email, password);
          addToast("欢迎回来", "success");
        }}
        onSignUp={async (email, password) => {
          await signUp(email, password);
          addToast("注册成功，请查收验证邮件", "info");
        }}
      />
    );
  }

  return mainApp;
}
