"use client";

import { useRef, useState, useMemo } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ArrowUpDown, ArrowUp, ArrowDown, Filter, X, Download, Upload, Trash2 } from "lucide-react";
import { Series, SortState, SortKey } from "@/app/types";
import { cn } from "@/lib/utils";

interface AuditModeProps {
  series: Series[];
  onSelect: (series: Series) => void;
  onImport?: () => void;
  onDelete?: (id: string) => void;
  sort: SortState;
  onSortChange: (sort: SortState) => void;
}

interface FilterState {
  title: string;
  author: string;
  versionType: string | null;
  purchaseStatus: string | null;
  readStatus: string | null;
}

const ROW_HEIGHT = 52;

const versionOptions = ["单行本", "完全版", "新装版", "文库版", "爱藏版", "大漫版"];
const purchaseOptions = ["预订中", "已到货", "寻找中"];
const readOptions = ["未读", "阅读中", "已读完", "计划重温"];

export function AuditMode({ series, onSelect, onImport, onDelete, sort, onSortChange }: AuditModeProps) {
  const [filters, setFilters] = useState<FilterState>({
    title: "",
    author: "",
    versionType: null,
    purchaseStatus: null,
    readStatus: null,
  });
  const [showFilters, setShowFilters] = useState(false);

  const sorted = useMemo(() => {
    // series 已由父组件按全局 sort 排好序，这里只做筛选
    return series.filter((s) => {
      if (filters.title && !s.title.includes(filters.title))
        return false;
      if (filters.author && !s.author.includes(filters.author))
        return false;
      if (filters.versionType && s.versionType !== filters.versionType)
        return false;
      if (filters.purchaseStatus && s.purchaseStatus !== filters.purchaseStatus)
        return false;
      if (filters.readStatus && s.readStatus !== filters.readStatus)
        return false;
      return true;
    });
  }, [series, filters]);

  const totalCostByCurrency = sorted.reduce(
    (acc, s) => {
      if (s.totalCost && s.currency) {
        acc[s.currency] = (acc[s.currency] || 0) + s.totalCost;
      }
      return acc;
    },
    {} as Record<string, number>
  );

  const exportCsv = () => {
    const headers = [
      "书名",
      "作者",
      "出版社",
      "版本",
      "收藏状态",
      "购入状态",
      "阅读状态",
      "已收卷数",
      "总卷数",
      "总价",
      "币种",
      "坐标",
      "拆封",
      "书腰",
      "喜爱程度",
      "首刷礼",
      "标签",
    ];
    const rows = sorted.map((s) => [
      s.title,
      s.author,
      s.publisher,
      s.versionType,
      s.status,
      s.purchaseStatus || "",
      s.readStatus || "",
      String(s.acquiredVolumes),
      String(s.totalVolumes),
      String(s.totalCost || ""),
      s.currency || "",
      s.location
        ? `${s.location.shelf}-${s.location.layer}-${s.location.grid}`
        : "",
      s.physical ? (s.physical.unsealed ? "已拆封" : "未拆封") : "",
      s.physical ? (s.physical.hasObi ? "有" : "无") : "",
      s.physical ? String(s.physical.foxingGrade) : "",
      s.physical?.firstPrintBonus || "",
      s.tags.join("/"),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) => {
            const str = String(cell).replace(/"/g, '""');
            return `"${str}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `manga-archive-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: sorted.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const virtualItems = virtualizer.getVirtualItems();

  const toggleSort = (key: SortKey) => {
    onSortChange({
      key,
      dir: sort.key === key && sort.dir === "asc" ? "desc" : "asc",
    });
  };

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== null && v !== ""
  ).length;

  const SortIcon = ({ colKey }: { colKey: SortKey }) => {
    if (sort.key !== colKey)
      return <ArrowUpDown className="ml-1 inline h-3 w-3 text-paper-300" />;
    return sort.dir === "asc" ? (
      <ArrowUp className="ml-1 inline h-3 w-3 text-paper-700" />
    ) : (
      <ArrowDown className="ml-1 inline h-3 w-3 text-paper-700" />
    );
  };

  const FilterChip = ({
    label,
    active,
    onClick,
  }: {
    label: string;
    active: boolean;
    onClick: () => void;
  }) => (
    <button
      onClick={onClick}
      className={cn(
        "rounded-md px-2 py-1 text-xs font-medium transition-colors",
        active
          ? "bg-paper-800 text-paper-50"
          : "bg-paper-100 text-paper-600 hover:bg-paper-200"
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Summary bar */}
      <div className="flex items-center justify-between border-b border-paper-200 bg-paper-50 px-6 py-3 text-sm">
        <div className="flex items-center gap-6">
          <span className="text-paper-500">
            共{" "}
            <span className="font-medium text-paper-900">{sorted.length}</span>{" "}
            部作品
          </span>
          <div className="flex items-center gap-4">
            {Object.entries(totalCostByCurrency).map(([currency, amount]) => (
              <span key={currency} className="text-paper-500">
                {currency}{" "}
                <span className="font-mono font-medium text-paper-900">
                  {amount.toLocaleString()}
                </span>
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onImport && (
            <button
              onClick={onImport}
              className="flex items-center gap-1.5 rounded-md bg-paper-200 px-2 py-1 text-xs font-medium text-paper-600 transition-colors hover:bg-paper-300"
            >
              <Upload className="h-3 w-3" />
              <span className="hidden sm:inline">导入</span>
            </button>
          )}
          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 rounded-md bg-paper-200 px-2 py-1 text-xs font-medium text-paper-600 transition-colors hover:bg-paper-300"
          >
            <Download className="h-3 w-3" />
            <span className="hidden sm:inline">导出</span>
          </button>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors",
              activeFilterCount > 0 || showFilters
                ? "bg-paper-800 text-paper-50"
                : "bg-paper-200 text-paper-600 hover:bg-paper-300"
            )}
          >
            <Filter className="h-3 w-3" />
            <span>筛选</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 rounded-full bg-paper-50 px-1 text-[10px] text-paper-800">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter bar */}
      {showFilters && (
        <div className="space-y-2 border-b border-paper-200 bg-paper-50 px-6 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-paper-400">
              书名
            </span>
            <input
              value={filters.title}
              onChange={(e) =>
                setFilters((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="输入书名筛选"
              className="rounded-md border border-paper-300 bg-paper-50 dark:border-paper-600 px-2 py-1 text-xs text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
            />
            {filters.title && (
              <button
                onClick={() => setFilters((f) => ({ ...f, title: "" }))}
                className="text-xs text-paper-400 hover:text-paper-700"
              >
                清除
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-paper-400">
              作者
            </span>
            <input
              value={filters.author}
              onChange={(e) =>
                setFilters((f) => ({ ...f, author: e.target.value }))
              }
              placeholder="输入作者名筛选"
              className="rounded-md border border-paper-300 bg-paper-50 dark:border-paper-600 px-2 py-1 text-xs text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
            />
            {filters.author && (
              <button
                onClick={() => setFilters((f) => ({ ...f, author: "" }))}
                className="text-xs text-paper-400 hover:text-paper-700"
              >
                清除
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-paper-400">
              版本
            </span>
            <FilterChip
              label="全部"
              active={filters.versionType === null}
              onClick={() =>
                setFilters((f) => ({ ...f, versionType: null }))
              }
            />
            {versionOptions.map((v) => (
              <FilterChip
                key={v}
                label={v}
                active={filters.versionType === v}
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    versionType: f.versionType === v ? null : v,
                  }))
                }
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-paper-400">
              购入
            </span>
            <FilterChip
              label="全部"
              active={filters.purchaseStatus === null}
              onClick={() =>
                setFilters((f) => ({ ...f, purchaseStatus: null }))
              }
            />
            {purchaseOptions.map((v) => (
              <FilterChip
                key={v}
                label={v}
                active={filters.purchaseStatus === v}
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    purchaseStatus: f.purchaseStatus === v ? null : v,
                  }))
                }
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-paper-400">
              阅读
            </span>
            <FilterChip
              label="全部"
              active={filters.readStatus === null}
              onClick={() =>
                setFilters((f) => ({ ...f, readStatus: null }))
              }
            />
            {readOptions.map((v) => (
              <FilterChip
                key={v}
                label={v}
                active={filters.readStatus === v}
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    readStatus: f.readStatus === v ? null : v,
                  }))
                }
              />
            ))}
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={() =>
                setFilters({
                  title: "",
                  author: "",
                  versionType: null,
                  purchaseStatus: null,
                  readStatus: null,
                })
              }
              className="flex items-center gap-1 text-xs text-paper-500 transition-colors hover:text-paper-800"
            >
              <X className="h-3 w-3" />
              清除筛选
            </button>
          )}
        </div>
      )}

      {/* List header */}
      <div className="grid grid-cols-12 gap-3 border-b border-paper-200 bg-paper-100 px-6 py-2 text-[10px] font-semibold uppercase tracking-wider text-paper-400">
        <button
          onClick={() => toggleSort("title")}
          className="col-span-3 flex items-center text-left sm:col-span-2 hover:text-paper-700"
        >
          书名 <SortIcon colKey="title" />
        </button>
        <button
          onClick={() => toggleSort("author")}
          className="col-span-2 hidden items-center text-left sm:flex hover:text-paper-700"
        >
          作者 <SortIcon colKey="author" />
        </button>
        <div className="col-span-1 hidden md:block">版本</div>
        <div className="col-span-1 hidden lg:block">购入</div>
        <div className="col-span-1 hidden lg:block">阅读</div>
        <div className="col-span-1 hidden xl:block">购入日期</div>
        <button
          onClick={() => toggleSort("totalVolumes")}
          className="col-span-1 flex items-center text-left hover:text-paper-700"
        >
          卷数 <SortIcon colKey="totalVolumes" />
        </button>
        <div className="col-span-1 hidden xl:block">坐标</div>
        <button
          onClick={() => toggleSort("totalCost")}
          className="col-span-1 flex items-center justify-end text-right hover:text-paper-700"
        >
          总价 <SortIcon colKey="totalCost" />
        </button>
        <div className="col-span-1 text-right">操作</div>
      </div>

      {/* Virtual list body */}
      <div ref={parentRef} className="flex-1 overflow-y-auto">
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            position: "relative",
          }}
        >
          {virtualItems.map((virtualItem) => {
            const item = sorted[virtualItem.index];
            const progress = Math.round(
              (item.acquiredVolumes / item.totalVolumes) * 100
            );

            return (
              <div
                key={item.id}
                data-index={virtualItem.index}
                ref={virtualizer.measureElement}
                onClick={() => onSelect(item)}
                className={cn(
                  "absolute left-0 right-0 grid w-full grid-cols-12 items-center gap-3 border-b border-paper-200 px-6 py-2.5 text-left text-sm transition-colors duration-150",
                  "cursor-pointer hover:bg-paper-100"
                )}
                style={{
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                {/* Title */}
                <div className="col-span-3 sm:col-span-2">
                  <span className="font-medium text-paper-900">
                    {item.title}
                  </span>
                </div>

                {/* Author */}
                <div className="col-span-2 hidden truncate text-paper-600 sm:block">
                  {item.author}
                </div>

                {/* Version */}
                <div className="col-span-1 hidden md:block">
                  <VersionBadge type={item.versionType} />
                </div>

                {/* Purchase status */}
                <div className="col-span-1 hidden lg:block">
                  {item.purchaseStatus ? (
                    <PurchaseBadge status={item.purchaseStatus} />
                  ) : (
                    <span className="text-paper-300">—</span>
                  )}
                </div>

                {/* Read status */}
                <div className="col-span-1 hidden lg:block">
                  {item.readStatus ? (
                    <ReadBadge status={item.readStatus} />
                  ) : (
                    <span className="text-paper-300">—</span>
                  )}
                </div>

                {/* Purchase date */}
                <div className="col-span-1 hidden truncate text-paper-500 xl:block">
                  {item.purchaseDate || <span className="text-paper-300">—</span>}
                </div>

                {/* Volumes + progress */}
                <div className="col-span-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-paper-700">
                      {item.acquiredVolumes}/{item.totalVolumes}
                    </span>
                  </div>
                  <div className="mt-1 h-1 w-14 overflow-hidden rounded-full bg-paper-200">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        progress === 100 ? "bg-emerald-600 dark:bg-emerald-500" : "bg-paper-600 dark:bg-paper-400"
                      )}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="col-span-1 hidden truncate font-mono text-[11px] text-paper-500 xl:block">
                  {item.location ? (
                    <span>
                      {item.location.shelf}·{item.location.layer}·
                      {item.location.grid}
                    </span>
                  ) : (
                    <span className="text-paper-300">—</span>
                  )}
                </div>

                {/* Cost */}
                <div className="col-span-1 text-right">
                  {item.totalCost ? (
                    <span className="font-mono text-paper-900">
                      {item.totalCost.toLocaleString()}
                      <span className="ml-0.5 text-[10px] text-paper-500">
                        {item.currency}
                      </span>
                    </span>
                  ) : (
                    <span className="text-paper-300">—</span>
                  )}
                </div>

                {/* Delete */}
                <div className="col-span-1 flex justify-end">
                  {onDelete && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`确定删除《${item.title}》？`)) {
                          onDelete(item.id);
                        }
                      }}
                      className="rounded p-1 text-paper-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950 dark:hover:text-rose-400"
                      title="删除"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PurchaseBadge({ status }: { status: Series["purchaseStatus"] }) {
  const styles: Record<string, string> = {
    预订中: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200",
    已到货: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    寻找中: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  };

  return (
    <span
      className={cn(
        "inline-block rounded px-1.5 py-0.5 text-[10px] font-medium",
        styles[status || ""] || "bg-paper-100 text-paper-600"
      )}
    >
      {status}
    </span>
  );
}

function ReadBadge({ status }: { status: Series["readStatus"] }) {
  const styles: Record<string, string> = {
    未读: "bg-paper-200 text-paper-600",
    阅读中: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
    已读完: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    计划重温: "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200",
  };

  return (
    <span
      className={cn(
        "inline-block rounded px-1.5 py-0.5 text-[10px] font-medium",
        styles[status || ""] || "bg-paper-100 text-paper-600"
      )}
    >
      {status}
    </span>
  );
}

function VersionBadge({ type }: { type: Series["versionType"] }) {
  const styles: Record<string, string> = {
    单行本: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    完全版: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200",
    新装版: "bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-200",
    文库版: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-200",
    爱藏版: "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-200",
    大漫版: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200",
  };

  return (
    <span
      className={cn(
        "inline-block rounded px-1.5 py-0.5 text-[10px] font-medium",
        styles[type] || "bg-paper-100 text-paper-600"
      )}
    >
      {type}
    </span>
  );
}
