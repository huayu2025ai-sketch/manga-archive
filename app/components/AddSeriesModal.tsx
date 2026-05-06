"use client";

import { useState, useEffect, useCallback } from "react";
import {
  X,
  Loader2,
  Plus,
  Upload,
} from "lucide-react";
import { Series } from "@/app/types";
import { cn } from "@/lib/utils";
import { uploadCoverImage } from "@/app/lib/api";
import { getSpineColor, getSpineWidth } from "@/app/lib/spine";
import { presetTags } from "@/app/lib/tags";

interface AddSeriesModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (series: Series) => void;
}



export function AddSeriesModal({ open, onClose, onAdd }: AddSeriesModalProps) {


  // Manual form state
  const [form, setForm] = useState({
    title: "",
    author: "",
    publisher: "",
    versionType: "单行本" as Series["versionType"],
    status: "收集中" as Series["status"],
    tags: [] as string[],
    totalVolumes: "",
    acquiredVolumes: "",
    purchaseStatus: "" as Series["purchaseStatus"] | "",
    readStatus: "" as Series["readStatus"] | "",
    totalCost: "",
    currency: "CNY" as Series["currency"],
    coverImageUrl: "",
  });


  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (open) {
      setForm({
        title: "",
        author: "",
        publisher: "",
        versionType: "单行本",
        status: "收集中",
        tags: [],
        totalVolumes: "",
        acquiredVolumes: "",
        purchaseStatus: "",
        readStatus: "",
        totalCost: "",
        currency: "CNY",
        coverImageUrl: "",
      });



      setUploading(false);
    }
  }, [open]);

  const updateForm = (patch: Partial<typeof form>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };



  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploading(true);
      const url = await uploadCoverImage(file);
      if (url) updateForm({ coverImageUrl: url });
      setUploading(false);
      e.target.value = "";
    },
    []
  );

  const handleSubmit = useCallback(() => {
    if (!form.title.trim() || !form.author.trim() || !form.publisher.trim())
      return;

    const totalVolumes = parseInt(form.totalVolumes) || 1;

    const series: Series = {
      id: crypto.randomUUID(),
      title: form.title.trim(),
      author: form.author.trim(),
      publisher: form.publisher.trim(),
      versionType: form.versionType,
      status: form.status,
      tags: form.tags,
      totalVolumes,
      acquiredVolumes: parseInt(form.acquiredVolumes) || 0,
      spineColor: getSpineColor(form.tags),
      spineWidth: getSpineWidth(form.versionType, totalVolumes),
      coverColor: "bg-stone-800",
      coverImageUrl: form.coverImageUrl || undefined,
      totalCost: form.totalCost ? parseFloat(form.totalCost) : undefined,
      currency: form.currency,
      purchaseStatus: form.purchaseStatus || undefined,
      readStatus: form.readStatus || undefined,
      physical: { unsealed: false, hasObi: false, foxingGrade: 0 },
    };

    onAdd(series);
    onClose();
  }, [form, onAdd, onClose]);





  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed left-1/2 top-[5%] z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-y-auto rounded-xl bg-paper-50 shadow-2xl ring-1 ring-paper-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-paper-200 px-5 py-4">
          <h2 className="text-base font-semibold text-paper-900">录入作品</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-paper-500 hover:bg-paper-200 hover:text-paper-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4">
            <div className="space-y-3">
              {/* Cover image */}
              <div className="flex gap-2">
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    封面图 URL
                  </label>
                  <input
                    value={form.coverImageUrl}
                    onChange={(e) =>
                      updateForm({ coverImageUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <label
                    className={cn(
                      "flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      uploading
                        ? "bg-paper-200 text-paper-400"
                        : "bg-paper-200 text-paper-600 hover:bg-paper-300"
                    )}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={uploading}
                      className="sr-only"
                    />
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>{uploading ? "上传中" : "上传"}</span>
                  </label>
                </div>
              </div>

              {form.coverImageUrl && (
                <div className="flex items-center gap-3 rounded-lg border border-paper-200 bg-paper-100 p-3">
                  <img
                    src={form.coverImageUrl}
                    alt="cover"
                    className="h-16 w-12 rounded object-cover shadow-cover"
                  />
                  <span className="text-xs text-paper-500">封面预览</span>
                </div>
              )}

              {/* Title + Original Title */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-paper-700">
                  书名 <span className="text-rose-500">*</span>
                </label>
                <input
                  value={form.title}
                  onChange={(e) => updateForm({ title: e.target.value })}
                  placeholder="书名"
                  className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                />
              </div>

              {/* Author + Publisher */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    作者 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    value={form.author}
                    onChange={(e) => updateForm({ author: e.target.value })}
                    placeholder="作者"
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    出版社 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    value={form.publisher}
                    onChange={(e) =>
                      updateForm({ publisher: e.target.value })
                    }
                    placeholder="出版社"
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Version + Status */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    版本
                  </label>
                  <select
                    value={form.versionType}
                    onChange={(e) =>
                      updateForm({
                        versionType: e.target.value as Series["versionType"],
                      })
                    }
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                  >
                    {[
                      "单行本",
                      "完全版",
                      "新装版",
                      "文库版",
                      "爱藏版",
                      "大漫版",
                    ].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    收藏状态
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      updateForm({
                        status: e.target.value as Series["status"],
                      })
                    }
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                  >
                    {["收集中", "已完结", "缺失"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Volumes */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    总卷数
                  </label>
                  <input
                    type="number"
                    value={form.totalVolumes}
                    onChange={(e) =>
                      updateForm({ totalVolumes: e.target.value })
                    }
                    placeholder="0"
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    已收卷数
                  </label>
                  <input
                    type="number"
                    value={form.acquiredVolumes}
                    onChange={(e) =>
                      updateForm({ acquiredVolumes: e.target.value })
                    }
                    placeholder="0"
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-paper-700">
                  标签
                </label>
                <div className="flex flex-wrap gap-2">
                  {presetTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        updateForm({
                          tags: form.tags.includes(tag)
                            ? form.tags.filter((t) => t !== tag)
                            : [...form.tags, tag],
                        })
                      }
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                        form.tags.includes(tag)
                          ? "bg-paper-800 text-paper-50"
                          : "bg-paper-100 text-paper-600 hover:bg-paper-200"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <input
                  value={form.tags.filter((t) => !presetTags.includes(t)).join(", ")}
                  onChange={(e) => {
                    const custom = e.target.value
                      .split(/[,，]/)
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .filter((t) => !presetTags.includes(t));
                    const selected = form.tags.filter((t) =>
                      presetTags.includes(t)
                    );
                    updateForm({ tags: [...selected, ...custom] });
                  }}
                  placeholder="自定义标签，用逗号分隔"
                  className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
                />
              </div>

              {/* Purchase status */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-paper-700">
                  购入状态
                </label>
                <div className="flex flex-wrap gap-2">
                  {(["预订中", "已到货", "寻找中"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() =>
                        updateForm({
                          purchaseStatus:
                            form.purchaseStatus === s ? "" : s,
                        })
                      }
                      className={cn(
                        "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                        form.purchaseStatus === s
                          ? "bg-paper-800 text-paper-50"
                          : "bg-paper-100 text-paper-600 hover:bg-paper-200"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Read status */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-paper-700">
                  阅读状态
                </label>
                <div className="flex flex-wrap gap-2">
                  {(["未读", "阅读中", "已读完", "计划重温"] as const).map(
                    (s) => (
                      <button
                        key={s}
                        onClick={() =>
                          updateForm({
                            readStatus: form.readStatus === s ? "" : s,
                          })
                        }
                        className={cn(
                          "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                          form.readStatus === s
                            ? "bg-paper-800 text-paper-50"
                            : "bg-paper-100 text-paper-600 hover:bg-paper-200"
                        )}
                      >
                        {s}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Cost */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    总价
                  </label>
                  <input
                    type="number"
                    value={form.totalCost}
                    onChange={(e) =>
                      updateForm({ totalCost: e.target.value })
                    }
                    placeholder="0"
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-paper-700">
                    币种
                  </label>
                  <select
                    value={form.currency}
                    onChange={(e) =>
                      updateForm({
                        currency: e.target.value as Series["currency"],
                      })
                    }
                    className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 focus:border-paper-500 focus:outline-none"
                  >
                    <option value="TWD">TWD</option>
                    <option value="HKD">HKD</option>
                    <option value="CNY">CNY</option>
                  </select>
                </div>
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={
                  !form.title.trim() ||
                  !form.author.trim() ||
                  !form.publisher.trim()
                }
                className={cn(
                  "flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-medium transition-colors",
                  !form.title.trim() ||
                    !form.author.trim() ||
                    !form.publisher.trim()
                    ? "bg-paper-200 text-paper-400"
                    : "bg-paper-800 text-paper-50 hover:bg-paper-900"
                )}
              >
                <Plus className="h-4 w-4" />
                <span>确认录入</span>
              </button>
            </div>

        </div>
      </div>
    </>
  );
}
