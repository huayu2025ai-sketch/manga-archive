"use client";

import { useRef, useEffect, useState, useMemo } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Series, CoverSize } from "@/app/types";
import { cn } from "@/lib/utils";

interface CoverWallProps {
  series: Series[];
  onSelect: (series: Series) => void;
  coverSize?: CoverSize;
}

const GAP = 16; // gap-4 = 16px

const SIZE_CONFIG: Record<
  CoverSize,
  { minColWidth: number; cardHeight: number }
> = {
  large: { minColWidth: 180, cardHeight: 280 },
  medium: { minColWidth: 140, cardHeight: 220 },
  small: { minColWidth: 100, cardHeight: 160 },
};

function getColumnCount(width: number, size: CoverSize): number {
  const { minColWidth } = SIZE_CONFIG[size];
  const count = Math.floor((width + GAP) / (minColWidth + GAP));
  return Math.max(2, count);
}

export function CoverWall({
  series,
  onSelect,
  coverSize = "large",
}: CoverWallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columnCount, setColumnCount] = useState(2);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      setColumnCount(getColumnCount(el.clientWidth, coverSize));
    };

    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [coverSize]);

  const rows = useMemo(() => {
    const result: (Series | null)[][] = [];
    for (let i = 0; i < series.length; i += columnCount) {
      const row: (Series | null)[] = [];
      for (let j = 0; j < columnCount; j++) {
        row.push(series[i + j] || null);
      }
      result.push(row);
    }
    return result;
  }, [series, columnCount]);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => SIZE_CONFIG[coverSize].cardHeight + GAP,
    overscan: 3,
  });

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <div ref={containerRef} className="h-full overflow-y-auto p-4">
      <div
        style={{ height: `${virtualizer.getTotalSize()}px`, position: "relative" }}
      >
        {virtualItems.map((virtualItem) => {
          const row = rows[virtualItem.index];
          return (
            <div
              key={virtualItem.index}
              data-index={virtualItem.index}
              ref={virtualizer.measureElement}
              className="absolute left-0 right-0"
              style={{
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <div
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                  gap: GAP,
                }}
              >
                {row.map(
                  (item, i) =>
                    item && (
                      <CoverCard
                        key={`${virtualItem.index}-${i}-${item.id}`}
                        series={item}
                        size={coverSize}
                        onClick={() => onSelect(item)}
                      />
                    )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CoverCard({
  series,
  size,
  onClick,
}: {
  series: Series;
  size: CoverSize;
  onClick: () => void;
}) {
  const progress = Math.round(
    (series.acquiredVolumes / series.totalVolumes) * 100
  );

  const isSmall = size === "small";
  const isMedium = size === "medium";

  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-md text-left",
        "transition-all duration-200 ease-out",
        "hover:-translate-y-1 hover:shadow-cover-hover",
        "focus:outline-none focus:ring-2 focus:ring-paper-500 dark:focus:ring-paper-300 focus:ring-offset-2",
        "shadow-cover"
      )}
    >
      {/* Cover image area */}
      <div
        className={cn(
          "relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden",
          !series.coverImageUrl && series.coverColor,
          !series.coverImageUrl && "dark:after:absolute dark:after:inset-0 dark:after:bg-black/30"
        )}
      >
        {series.coverImageUrl ? (
          <img
            src={series.coverImageUrl}
            alt={series.title}
            className="absolute inset-0 h-full w-full object-contain"
            loading="lazy"
          />
        ) : (
          <>
            {/* Subtle texture overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/10" />

            {/* Title on cover */}
            <div className="relative z-10 px-4 text-center">
              <h3
                className={cn(
                  "font-bold leading-tight text-white/95",
                  isSmall ? "text-sm" : isMedium ? "text-base" : "text-lg"
                )}
              >
                {series.title}
              </h3>
              <p
                className={cn(
                  "mt-1 text-white/60",
                  isSmall ? "text-[10px]" : "text-xs"
                )}
              >
                {series.author}
              </p>
            </div>
          </>
        )}

        {/* Version badge */}
        <div className="absolute left-2 top-2">
          <span
            className={cn(
              "rounded bg-black/40 font-medium text-white/80 backdrop-blur-sm",
              isSmall ? "px-1 py-0 text-[8px]" : "px-1.5 py-0.5 text-[10px]"
            )}
          >
            {series.versionType}
          </span>
        </div>

        {/* Status badge */}
        {series.status === "已完结" && (
          <div className="absolute right-2 top-2">
            <span
              className={cn(
                "rounded bg-emerald-900/60 font-medium text-emerald-100 backdrop-blur-sm",
                isSmall ? "px-1 py-0 text-[8px]" : "px-1.5 py-0.5 text-[10px]"
              )}
            >
              完结
            </span>
          </div>
        )}
      </div>

      {/* Info panel */}
      <div
        className={cn(
          "flex flex-col gap-1.5 bg-paper-50",
          isSmall ? "p-1.5" : "p-3"
        )}
      >
        <div className="flex items-center justify-between">
          {!isSmall && (
            <span
              className={cn(
                "text-paper-500",
                isMedium ? "text-[10px]" : "text-xs"
              )}
            >
              {series.publisher}
            </span>
          )}
          <span
            className={cn(
              "font-medium text-paper-700",
              isSmall ? "text-[10px]" : isMedium ? "text-[11px]" : "text-xs"
            )}
          >
            {series.acquiredVolumes}/{series.totalVolumes} 卷
          </span>
        </div>

        {/* Progress bar */}
        {!isSmall && (
          <div className="h-1 w-full overflow-hidden rounded-full bg-paper-200">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                progress === 100 ? "bg-emerald-600 dark:bg-emerald-500" : "bg-paper-600 dark:bg-paper-400"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Tags */}
        {!isSmall && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {series.tags.slice(0, isMedium ? 1 : 2).map((tag) => (
              <span
                key={tag}
                className={cn(
                  "rounded bg-paper-200 text-paper-600",
                  isMedium
                    ? "px-1 py-0 text-[9px]"
                    : "px-1.5 py-0.5 text-[10px]"
                )}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </button>
  );
}
