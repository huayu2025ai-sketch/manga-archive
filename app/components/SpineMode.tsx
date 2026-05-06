"use client";

import { useRef, useState, useEffect } from "react";
import { Series } from "@/app/types";
import { cn } from "@/lib/utils";
import {
  getSpineColor,
  getSpineHeight,
  getSpineWidth,
} from "@/app/lib/spine";

interface SpineModeProps {
  series: Series[];
  onSelect: (series: Series) => void;
}

const SHELF_GAP = 4;
const SHELF_PADDING_X = 32;
const SHELF_THICKNESS = 10;
const SHELF_MARGIN_BOTTOM = 20;

export function SpineMode({ series, onSelect }: SpineModeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shelves, setShelves] = useState<Series[][]>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const calculateShelves = () => {
      const width = el.clientWidth;
      const availableWidth = Math.max(width - SHELF_PADDING_X * 2, 200);

      const result: Series[][] = [];
      let current: Series[] = [];
      let currentWidth = 0;

      for (const s of series) {
        const w = getSpineWidth(s.versionType, s.totalVolumes);
        const addedWidth = current.length === 0 ? w : w + SHELF_GAP;

        if (currentWidth + addedWidth > availableWidth && current.length > 0) {
          result.push(current);
          current = [s];
          currentWidth = w;
        } else {
          current.push(s);
          currentWidth += addedWidth;
        }
      }
      if (current.length > 0) result.push(current);
      setShelves(result);
    };

    calculateShelves();

    const ro = new ResizeObserver(calculateShelves);
    ro.observe(el);
    return () => ro.disconnect();
  }, [series]);

  return (
    <div
      ref={containerRef}
      className="h-full overflow-y-auto"
      style={{
        backgroundColor: "var(--shelf-bg)",
        backgroundImage: `
          repeating-linear-gradient(
            90deg,
            transparent,
            transparent 3px,
            rgba(0,0,0,0.06) 3px,
            rgba(0,0,0,0.06) 4px
          )
        `,
      }}
    >
      <div className="mx-auto max-w-[1600px] px-6 py-6">
        {/* Bookcase frame */}
        <div
          className="relative rounded-md px-4 pt-4 pb-2"
          style={{
            backgroundColor: "var(--shelf-board)",
            boxShadow:
              "inset 0 0 60px rgba(0,0,0,0.08), 0 12px 40px rgba(0,0,0,0.12)",
            border: "1px solid rgba(120,80,50,0.15)",
          }}
        >
          {/* Top board */}
          <div
            className="absolute -top-3 left-2 right-2 rounded-sm"
            style={{
              height: 10,
              backgroundColor: "var(--shelf-top)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.2), 0 4px 12px rgba(0,0,0,0.15)",
            }}
          />

          {/* Left side panel */}
          <div
            className="absolute top-2 bottom-2 left-2 w-2.5 rounded-sm"
            style={{
              backgroundColor: "var(--shelf-panel)",
              boxShadow: "inset -1px 0 2px rgba(0,0,0,0.08)",
            }}
          />

          {/* Right side panel */}
          <div
            className="absolute top-2 bottom-2 right-2 w-2.5 rounded-sm"
            style={{
              backgroundColor: "var(--shelf-panel)",
              boxShadow: "inset 1px 0 2px rgba(0,0,0,0.08)",
            }}
          />

          {/* Shelves */}
          <div className="relative">
            {shelves.map((shelf, i) => (
              <div
                key={i}
                style={{ marginBottom: SHELF_MARGIN_BOTTOM }}
              >
                {/* Spines row */}
                <div
                  className="flex items-end"
                  style={{
                    paddingLeft: SHELF_PADDING_X,
                    paddingRight: SHELF_PADDING_X,
                    gap: SHELF_GAP,
                  }}
                >
                  {shelf.map((item) => (
                    <SpineItem
                      key={item.id}
                      series={item}
                      onClick={() => onSelect(item)}
                    />
                  ))}
                </div>

                {/* Shelf board */}
                <div
                  className="relative w-full"
                  style={{
                    height: SHELF_THICKNESS,
                    backgroundColor: "var(--shelf-front)",
                    boxShadow: `
                      inset 0 1px 0 var(--shelf-highlight),
                      0 6px 12px rgba(0,0,0,0.12),
                      0 2px 4px rgba(0,0,0,0.08)
                    `,
                    borderRadius: "0 0 2px 2px",
                  }}
                >
                  {/* Shelf highlight */}
                  <div
                    className="absolute top-0 left-0 right-0 h-px"
                    style={{ backgroundColor: "var(--shelf-highlight)" }}
                  />
                </div>
              </div>
            ))}

            {shelves.length === 0 && (
              <div className="flex h-64 items-center justify-center text-sm text-paper-400">
                暂无书籍
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SpineItem({
  series,
  onClick,
}: {
  series: Series;
  onClick: () => void;
}) {
  const height = getSpineHeight(series.versionType);
  const width = getSpineWidth(series.versionType, series.totalVolumes);
  const spineColor = getSpineColor(series.tags);

  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative flex flex-col items-center justify-end rounded-t-sm transition-transform duration-200 ease-out",
        "hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-paper-500 dark:focus:ring-paper-300 focus:ring-offset-2"
      )}
      style={{ width, height }}
      title={`${series.title} (${series.acquiredVolumes}/${series.totalVolumes})`}
    >
      {/* Spine body with gradient and shadow */}
      <div
        className={cn(
          "absolute inset-0 rounded-t-sm bg-gradient-to-b",
          spineColor,
          "shadow-spine group-hover:shadow-spine-hover transition-shadow duration-200"
        )}
      >
        {/* Highlight on the left edge */}
        <div className="absolute inset-y-0 left-0 w-px bg-white/10" />

        {/* Top crease line */}
        <div className="absolute top-0 inset-x-0 h-px bg-black/20" />
      </div>

      {/* Vertical title */}
      <div className="relative z-10 mb-3 flex-1 overflow-hidden pt-6">
        <span
          className="writing-vertical block text-xs font-bold tracking-widest text-white/90 select-none"
          style={{ fontFamily: "'Noto Sans TC', sans-serif" }}
        >
          {series.title}
        </span>
      </div>

      {/* Author */}
      <div className="relative z-10 mb-2">
        <span className="writing-vertical block text-[10px] tracking-wider text-white/40 select-none">
          {series.author}
        </span>
      </div>

      {/* Publisher mark at bottom */}
      <div className="relative z-10 mb-2">
        <span className="writing-vertical block text-[10px] tracking-wider text-white/50 select-none">
          {series.publisher}
        </span>
      </div>

      {/* Bottom page edge - simulates the pages visible at the bottom */}
      <div
        className="absolute bottom-0 inset-x-0 rounded-b-[1px]"
        style={{
          height: 3,
          background: "linear-gradient(to top, #c4b5a0, #e0d8c8)",
          opacity: 0.9,
        }}
      />
    </button>
  );
}
