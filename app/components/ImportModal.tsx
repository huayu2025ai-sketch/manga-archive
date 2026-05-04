"use client";

import { useState, useCallback } from "react";
import { X, Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { Series } from "@/app/types";
import { cn } from "@/lib/utils";

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (seriesList: Series[]) => void;
}

export function ImportModal({ open, onClose, onImport }: ImportModalProps) {
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<Series[]>([]);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setText("");
    setPreview([]);
    setError(null);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const parseJson = (raw: string): Series[] => {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("JSON 必须是数组");
    return parsed.map((item, i) => validateItem(item, i));
  };

  const parseCsv = (raw: string): Series[] => {
    const lines = raw.trim().split("\n");
    if (lines.length < 2) throw new Error("CSV 至少需要包含表头和一行数据");

    // Simple CSV parser: handles quoted fields with commas
    const parseLine = (line: string): string[] => {
      const result: string[] = [];
      let current = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (char === "," && !inQuotes) {
          result.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result.map((s) => s.replace(/^"|"$/g, "").replace(/""/g, '"'));
    };

    const headers = parseLine(lines[0]);
    const rows = lines.slice(1);

    return rows.map((line, idx) => {
      const cells = parseLine(line);
      const get = (name: string) => {
        const i = headers.indexOf(name);
        return i >= 0 ? cells[i] || "" : "";
      };

      const item: Partial<Series> = {
        title: get("书名") || `未命名-${idx + 1}`,
        author: get("作者") || "未知",
        publisher: get("出版社") || "未知",
        versionType: (get("版本") as Series["versionType"]) || "单行本",
        status: (get("收藏状态") as Series["status"]) || "收集中",
        tags: get("标签")
          ? get("标签").split("/").filter(Boolean)
          : [],
        totalVolumes: parseInt(get("总卷数")) || 1,
        acquiredVolumes: parseInt(get("已收卷数")) || 0,
        totalCost: get("总价") ? parseFloat(get("总价")) : undefined,
        currency: (get("币种") as Series["currency"]) || undefined,
        purchaseStatus: (get("购入状态") as Series["purchaseStatus"]) || undefined,
        readStatus: (get("阅读状态") as Series["readStatus"]) || undefined,
        coverImageUrl: get("封面图") || undefined,
      };

      if (get("坐标")) {
        const [shelf, layer, grid] = get("坐标").split("-");
        item.location = { shelf: shelf || "", layer: layer || "", grid: grid || "" };
      }

      if (get("拆封") || get("书腰") || get("喜爱程度")) {
        item.physical = {
          unsealed: get("拆封") === "已拆封",
          hasObi: get("书腰") === "有",
          foxingGrade: parseInt(get("喜爱程度")) || 0,
          firstPrintBonus: get("首刷礼") || undefined,
        };
      }

      return validateItem(item, idx);
    });
  };

  const validateItem = (item: Partial<Series>, idx: number): Series => {
    if (!item.title) throw new Error(`第 ${idx + 1} 行缺少书名`);
    return {
      id: crypto.randomUUID(),
      title: item.title,
      originalTitle: item.originalTitle,
      author: item.author || "未知",
      publisher: item.publisher || "未知",
      versionType: item.versionType || "单行本",
      status: item.status || "收集中",
      tags: item.tags || [],
      totalVolumes: item.totalVolumes || 1,
      acquiredVolumes: item.acquiredVolumes || 0,
      spineColor: item.spineColor || "from-stone-800 to-stone-900",
      spineWidth: item.spineWidth || 30,
      coverColor: item.coverColor || "bg-stone-800",
      coverImageUrl: item.coverImageUrl,
      totalCost: item.totalCost,
      currency: item.currency,
      purchaseStatus: item.purchaseStatus,
      readStatus: item.readStatus,
      physical: item.physical,
      location: item.location,
    };
  };

  const handleParse = useCallback(() => {
    setError(null);
    setPreview([]);
    if (!text.trim()) return;

    try {
      let list: Series[];
      if (text.trim().startsWith("[") || text.trim().startsWith("{")) {
        list = parseJson(text.trim());
      } else {
        list = parseCsv(text.trim());
      }
      setPreview(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "解析失败");
    }
  }, [text]);

  const handleImport = useCallback(() => {
    if (preview.length === 0) return;
    onImport(preview);
    handleClose();
  }, [preview, onImport, handleClose]);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="fixed left-1/2 top-[10%] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-xl bg-paper-50 shadow-2xl ring-1 ring-paper-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-paper-200 px-5 py-4">
          <h2 className="text-base font-semibold text-paper-900">导入数据</h2>
          <button
            onClick={handleClose}
            className="rounded-md p-1.5 text-paper-500 hover:bg-paper-200 hover:text-paper-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-5 space-y-4">
          <p className="text-xs text-paper-500">
            支持粘贴由本系统导出的 CSV，或符合格式的 JSON 数组。
          </p>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`CSV 示例：\n书名,作者,出版社,版本,收藏状态,已收卷数,总卷数\n火凤燎原,陈某,东立,单行本,收集中,62,78\n...\n\n或 JSON 数组：`}
            rows={8}
            className="w-full resize-none rounded-lg border border-paper-300 bg-paper-50 px-3 py-2 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
          />

          <div className="flex items-center gap-2">
            <button
              onClick={handleParse}
              disabled={!text.trim()}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                !text.trim()
                  ? "bg-paper-200 text-paper-400"
                  : "bg-paper-800 text-paper-50 hover:bg-paper-900"
              )}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>解析</span>
            </button>

            {preview.length > 0 && (
              <span className="text-xs text-paper-500">
                解析成功：{preview.length} 部作品
              </span>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {preview.length > 0 && (
            <div className="rounded-lg border border-paper-200 bg-paper-100">
              <div className="max-h-48 overflow-y-auto px-3 py-2">
                {preview.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-2 py-1 text-sm"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span className="font-medium text-paper-900">{s.title}</span>
                    <span className="text-xs text-paper-500">
                      {s.author} · {s.totalVolumes} 卷
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={handleImport}
                className="flex w-full items-center justify-center gap-1.5 rounded-b-lg bg-paper-800 py-2.5 text-sm font-medium text-paper-50 transition-colors hover:bg-paper-900"
              >
                <Upload className="h-4 w-4" />
                <span>确认导入 {preview.length} 部作品</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
