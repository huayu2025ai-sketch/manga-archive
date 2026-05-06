"use client";

import { useState, useEffect, useCallback } from "react";
import {
  X,
  MapPin,
  Package,
  BookOpenCheck,
  Bookmark,
  BookOpen,
  Plus,
  Trash2,
  Save,
  XCircle,
  Upload,
  Star,
} from "lucide-react";
import { Series, Volume } from "@/app/types";
import { cn } from "@/lib/utils";
import {
  fetchVolumes,
  createVolume,
  deleteVolume,
  uploadCoverImage,
} from "@/app/lib/api";
import { presetTags } from "@/app/lib/tags";

interface DetailPanelProps {
  series: Series | null;
  onClose: () => void;
  onUpdate?: (updated: Series) => void;
  onDelete?: (id: string) => void;
}

export function DetailPanel({ series, onClose, onUpdate, onDelete }: DetailPanelProps) {
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [showAddVolume, setShowAddVolume] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploading, setUploading] = useState(false);


  useEffect(() => {
    if (!series) {
      setVolumes([]);
      return;
    }
    let cancelled = false;
    fetchVolumes(series.id).then((data) => {
      if (!cancelled && data) setVolumes(data);
    });
    return () => {
      cancelled = true;
    };
  }, [series?.id]);

  const update = (patch: Partial<Series>) => {
    if (!onUpdate || !series) return;
    onUpdate({ ...series, ...patch });
  };

  const updatePhysical = (patch: Partial<Series["physical"]>) => {
    if (!onUpdate || !series) return;
    onUpdate({
      ...series,
      physical: { ...series.physical, ...patch } as Series["physical"],
    });
  };

  const handleCoverUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !series) return;
      setUploading(true);
      const url = await uploadCoverImage(file);
      if (url) update({ coverImageUrl: url });
      setUploading(false);
      e.target.value = "";
    },
    [series]
  );

  const handleAddVolume = useCallback(
    async (volume: Omit<Volume, "id">) => {
      if (!series) return;
      const created = await createVolume(volume);
      if (created) {
        setVolumes((prev) =>
          [...prev, created].sort((a, b) => a.volNumber - b.volNumber)
        );
        setShowAddVolume(false);
      }
    },
    [series]
  );

  const handleDeleteVolume = useCallback(async (id: string) => {
    const ok = await deleteVolume(id);
    if (ok) {
      setVolumes((prev) => prev.filter((v) => v.id !== id));
    }
  }, []);

  if (!series) return null;

  const handleDelete = () => {
    if (!onDelete) return;
    onDelete(series.id);
    setConfirmDelete(false);
    onClose();
  };

  const progress = Math.round(
    (series.acquiredVolumes / series.totalVolumes) * 100
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity duration-200",
          series ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={cn(
          "fixed z-50 transform bg-paper-50 shadow-2xl transition-transform duration-300 ease-out",
          "bottom-0 left-0 right-0 h-[85vh] rounded-t-xl sm:left-auto sm:right-0 sm:top-0 sm:h-full sm:w-full sm:max-w-md sm:rounded-none",
          series
            ? "translate-y-0 sm:translate-x-0"
            : "translate-y-full sm:translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-paper-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-paper-900">馆藏详情</h2>
            <div className="flex items-center gap-1">
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-rose-600">确认删除?</span>
                  <button
                    onClick={handleDelete}
                    className="rounded-md bg-rose-600 px-2 py-1 text-xs font-medium text-white hover:bg-rose-700"
                  >
                    删除
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-md bg-paper-200 px-2 py-1 text-xs text-paper-600 hover:bg-paper-300"
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="rounded-md p-1.5 text-paper-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950 dark:hover:text-rose-400"
                  title="删除系列"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={onClose}
                className="rounded-md p-1.5 text-paper-500 transition-colors hover:bg-paper-200 hover:text-paper-900"
                aria-label="关闭"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {/* Cover image */}
            {series.coverImageUrl ? (
              <div className="mb-3 flex justify-center overflow-hidden rounded-lg bg-paper-100">
                <img
                  src={series.coverImageUrl}
                  alt={series.title}
                  className="h-auto max-h-[400px] w-auto max-w-full object-contain"
                />
              </div>
            ) : (
              <div
                className={cn(
                  "mb-3 flex h-40 items-center justify-center rounded-lg",
                  series.coverColor
                )}
              >
                <BookOpen className="h-10 w-10 text-white/40" />
              </div>
            )}
            <div className="mb-6 flex gap-2">
              <input
                value={series.coverImageUrl || ""}
                onChange={(e) =>
                  update({
                    coverImageUrl: e.target.value || undefined,
                  })
                }
                placeholder="封面图 URL"
                className="flex-1 rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
              />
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
                  onChange={handleCoverUpload}
                  disabled={uploading}
                  className="sr-only"
                />
                {uploading ? (
                  <span className="text-xs">上传中</span>
                ) : (
                  <Upload className="h-4 w-4" />
                )}
              </label>
            </div>

            {/* Title block */}
            <div className="mb-6">
              <input
                value={series.title}
                onChange={(e) => update({ title: e.target.value })}
                className="w-full border-b border-paper-200 bg-transparent dark:border-paper-700 px-0 py-1 text-2xl font-bold text-paper-900 focus:border-paper-500 focus:outline-none"
              />
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-paper-500">作者</label>
                <input
                  value={series.author}
                  onChange={(e) => update({ author: e.target.value })}
                  className="mt-0.5 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm font-medium text-paper-900 focus:border-paper-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-paper-500">出版社</label>
                <input
                  value={series.publisher}
                  onChange={(e) => update({ publisher: e.target.value })}
                  className="mt-0.5 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm font-medium text-paper-900 focus:border-paper-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-paper-500">版本</label>
                <select
                  value={series.versionType}
                  onChange={(e) =>
                    update({
                      versionType: e.target.value as Series["versionType"],
                    })
                  }
                  className="mt-0.5 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm font-medium text-paper-900 focus:border-paper-500 focus:outline-none"
                >
                  {["单行本", "完全版", "新装版", "文库版", "爱藏版", "大漫版"].map(
                    (v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-paper-500">收藏状态</label>
                <select
                  value={series.status}
                  onChange={(e) =>
                    update({ status: e.target.value as Series["status"] })
                  }
                  className="mt-0.5 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm font-medium text-paper-900 focus:border-paper-500 focus:outline-none"
                >
                  {["收集中", "已完结", "缺失"].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-paper-500">出版日期</label>
                <input
                  type="date"
                  value={series.publishedDate || ""}
                  onChange={(e) =>
                    update({
                      publishedDate: e.target.value || undefined,
                    })
                  }
                  className="mt-0.5 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm font-medium text-paper-900 focus:border-paper-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-paper-500">购入日期</label>
                <input
                  type="date"
                  value={series.purchaseDate || ""}
                  onChange={(e) =>
                    update({
                      purchaseDate: e.target.value || undefined,
                    })
                  }
                  className="mt-0.5 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm font-medium text-paper-900 focus:border-paper-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Location */}
            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-2 text-sm text-paper-500">
                <MapPin className="h-4 w-4" />
                <span>坐标</span>
              </div>
              <div className="flex gap-2">
                <input
                  value={series.location?.shelf || ""}
                  onChange={(e) =>
                    update({
                      location: {
                        shelf: e.target.value,
                        layer: series.location?.layer || "",
                        grid: series.location?.grid || "",
                      },
                    })
                  }
                  placeholder="书架"
                  className="flex-1 rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1.5 text-sm focus:border-paper-500 focus:outline-none"
                />
                <input
                  value={series.location?.layer || ""}
                  onChange={(e) =>
                    update({
                      location: {
                        shelf: series.location?.shelf || "",
                        layer: e.target.value,
                        grid: series.location?.grid || "",
                      },
                    })
                  }
                  placeholder="层"
                  className="w-16 rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1.5 text-sm text-center focus:border-paper-500 focus:outline-none"
                />
                <input
                  value={series.location?.grid || ""}
                  onChange={(e) =>
                    update({
                      location: {
                        shelf: series.location?.shelf || "",
                        layer: series.location?.layer || "",
                        grid: e.target.value,
                      },
                    })
                  }
                  placeholder="格"
                  className="w-16 rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1.5 text-sm text-center focus:border-paper-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Purchase status */}
            <div className="mt-6">
              <div className="mb-2 flex items-center gap-2 text-sm text-paper-500">
                <Package className="h-4 w-4" />
                <span>购入状态</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["预订中", "已到货", "寻找中"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() =>
                      update({
                        purchaseStatus:
                          series.purchaseStatus === s ? undefined : s,
                      })
                    }
                    className={cn(
                      "rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-150",
                      series.purchaseStatus === s
                        ? "bg-paper-800 text-paper-50 shadow-sm"
                        : "bg-paper-100 text-paper-600 hover:bg-paper-200"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Read status */}
            <div className="mt-5">
              <div className="mb-2 flex items-center gap-2 text-sm text-paper-500">
                <BookOpenCheck className="h-4 w-4" />
                <span>阅读状态</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["未读", "阅读中", "已读完", "计划重温"] as const).map(
                  (s) => (
                    <button
                      key={s}
                      onClick={() =>
                        update({
                          readStatus:
                            series.readStatus === s ? undefined : s,
                        })
                      }
                      className={cn(
                        "rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-150",
                        series.readStatus === s
                          ? "bg-paper-800 text-paper-50 shadow-sm"
                          : "bg-paper-100 text-paper-600 hover:bg-paper-200"
                      )}
                    >
                      {s}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Physical status */}
            {series.physical && (
              <div className="mt-6 rounded-xl border border-paper-200 bg-paper-50 dark:border-paper-700 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-paper-700">
                  <Bookmark className="h-4 w-4" />
                  <span>物理状态</span>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <ToggleButton
                      label={series.physical.unsealed ? "已拆封" : "未拆封"}
                      active={series.physical.unsealed}
                      onClick={() =>
                        updatePhysical({
                          unsealed: !series.physical?.unsealed,
                        })
                      }
                    />
                    <ToggleButton
                      label={series.physical.hasObi ? "有书腰" : "无书腰"}
                      active={series.physical.hasObi}
                      onClick={() =>
                        updatePhysical({
                          hasObi: !series.physical?.hasObi,
                        })
                      }
                    />
                  </div>

                  {series.physical.firstPrintBonus && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-paper-500">首刷礼</span>
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                        {series.physical.firstPrintBonus}
                      </span>
                    </div>
                  )}

                  <div>
                    <div className="mb-1.5 text-xs text-paper-500">
                      喜爱程度
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((grade) => (
                        <button
                          key={grade}
                          onClick={() =>
                            updatePhysical({
                              foxingGrade:
                                series.physical?.foxingGrade === grade
                                  ? 0
                                  : grade,
                            })
                          }
                          className="rounded p-0.5 transition-colors"
                          title={`${grade} 星`}
                        >
                          <Star
                            className={cn(
                              "h-5 w-5 transition-colors",
                              (series.physical?.foxingGrade || 0) >= grade
                                ? "fill-amber-400 text-amber-400"
                                : "text-paper-300 hover:text-paper-400"
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Progress */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-paper-500">收藏进度</span>
                <span className="font-medium text-paper-900">
                  {series.acquiredVolumes} / {series.totalVolumes} 卷
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-paper-500">已收卷数</label>
                  <input
                    type="number"
                    value={series.acquiredVolumes}
                    onChange={(e) =>
                      update({
                        acquiredVolumes: parseInt(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm focus:border-paper-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-paper-500">总卷数</label>
                  <input
                    type="number"
                    value={series.totalVolumes}
                    onChange={(e) =>
                      update({
                        totalVolumes: parseInt(e.target.value) || 1,
                      })
                    }
                    className="mt-1 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm focus:border-paper-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-paper-200">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    progress === 100 ? "bg-emerald-600 dark:bg-emerald-500" : "bg-paper-800 dark:bg-paper-500"
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1 text-right text-xs text-paper-500">
                {progress}%
              </p>
            </div>

            {/* Cost */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-paper-500">购入总价</label>
                <input
                  type="number"
                  value={series.totalCost || ""}
                  onChange={(e) =>
                    update({
                      totalCost: e.target.value
                        ? parseFloat(e.target.value)
                        : undefined,
                    })
                  }
                  className="mt-1 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm focus:border-paper-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-paper-500">币种</label>
                <select
                  value={series.currency || "CNY"}
                  onChange={(e) =>
                    update({ currency: e.target.value as Series["currency"] })
                  }
                  className="mt-1 w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-2 py-1 text-sm focus:border-paper-500 focus:outline-none"
                >
                  <option value="TWD">TWD</option>
                  <option value="HKD">HKD</option>
                  <option value="CNY">CNY</option>
                </select>
              </div>
            </div>

            {/* Tags */}
            <div className="mt-6 space-y-2">
              <label className="text-sm text-paper-500">标签</label>
              <div className="flex flex-wrap gap-2">
                {presetTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      update({
                        tags: series.tags.includes(tag)
                          ? series.tags.filter((t) => t !== tag)
                          : [...series.tags, tag],
                      })
                    }
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                      series.tags.includes(tag)
                        ? "bg-paper-800 text-paper-50"
                        : "bg-paper-100 text-paper-600 hover:bg-paper-200"
                    )}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <input
                value={series.tags.filter((t) => !presetTags.includes(t)).join(", ")}
                onChange={(e) => {
                  const custom = e.target.value
                    .split(/[,，]/)
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .filter((t) => !presetTags.includes(t));
                  const selected = series.tags.filter((t) =>
                    presetTags.includes(t)
                  );
                  update({ tags: [...selected, ...custom] });
                }}
                placeholder="自定义标签，用逗号分隔"
                className="w-full rounded border border-paper-200 bg-paper-50 dark:border-paper-700 px-3 py-2 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
              />
            </div>

            {/* Volumes */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-medium text-paper-700">
                  卷册明细
                </span>
                <button
                  onClick={() => setShowAddVolume((v) => !v)}
                  className="flex items-center gap-1 rounded-md bg-paper-200 px-2 py-1 text-xs font-medium text-paper-600 transition-colors hover:bg-paper-300"
                >
                  <Plus className="h-3 w-3" />
                  <span>添加卷</span>
                </button>
              </div>

              {showAddVolume && (
                <VolumeForm
                  seriesId={series.id}
                  onSave={handleAddVolume}
                  onCancel={() => setShowAddVolume(false)}
                />
              )}

              {volumes.length === 0 ? (
                <p className="text-xs text-paper-400">暂无卷册记录</p>
              ) : (
                <div className="space-y-2">
                  {volumes.map((vol) => (
                    <VolumeRow
                      key={vol.id}
                      volume={vol}
                      onDelete={handleDeleteVolume}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ToggleButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-150",
        active
          ? "bg-paper-800 text-paper-50 shadow-sm"
          : "bg-paper-100 text-paper-600 hover:bg-paper-200"
      )}
    >
      {label}
    </button>
  );
}

function VolumeForm({
  seriesId,
  onSave,
  onCancel,
}: {
  seriesId: string;
  onSave: (v: Omit<Volume, "id">) => void;
  onCancel: () => void;
}) {
  const [volNumber, setVolNumber] = useState("");
  const [isbn, setIsbn] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<Volume["currency"]>("CNY");
  const [grade, setGrade] = useState("");
  const [date, setDate] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      seriesId,
      volNumber: parseInt(volNumber) || 1,
      isbn: isbn || undefined,
      purchasePrice: price ? parseFloat(price) : undefined,
      currency,
      conditionGrade: grade ? parseInt(grade) : undefined,
      purchaseDate: date || undefined,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-3 grid grid-cols-2 gap-2 rounded-lg border border-paper-200 bg-paper-100 p-3"
    >
      <input
        placeholder="卷号"
        value={volNumber}
        onChange={(e) => setVolNumber(e.target.value)}
        className="rounded border border-paper-300 px-2 py-1.5 text-xs dark:border-paper-600 focus:border-paper-500 focus:outline-none"
        required
      />
      <input
        placeholder="ISBN"
        value={isbn}
        onChange={(e) => setIsbn(e.target.value)}
        className="rounded border border-paper-300 px-2 py-1.5 text-xs dark:border-paper-600 focus:border-paper-500 focus:outline-none"
      />
      <input
        placeholder="价格"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        className="rounded border border-paper-300 px-2 py-1.5 text-xs dark:border-paper-600 focus:border-paper-500 focus:outline-none"
      />
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value as Volume["currency"])}
        className="rounded border border-paper-300 px-2 py-1.5 text-xs dark:border-paper-600 focus:border-paper-500 focus:outline-none"
      >
        <option value="TWD">TWD</option>
        <option value="HKD">HKD</option>
        <option value="CNY">CNY</option>
      </select>
      <input
        placeholder="品相 0-5"
        value={grade}
        onChange={(e) => setGrade(e.target.value)}
        className="rounded border border-paper-300 px-2 py-1.5 text-xs dark:border-paper-600 focus:border-paper-500 focus:outline-none"
      />
      <input
        type="date"
        placeholder="购入日期"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="rounded border border-paper-300 px-2 py-1.5 text-xs dark:border-paper-600 focus:border-paper-500 focus:outline-none"
      />
      <div className="col-span-2 flex gap-2">
        <button
          type="submit"
          className="flex flex-1 items-center justify-center gap-1 rounded bg-paper-800 py-1.5 text-xs font-medium text-paper-50 hover:bg-paper-900"
        >
          <Save className="h-3 w-3" />
          保存
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex flex-1 items-center justify-center gap-1 rounded bg-paper-200 py-1.5 text-xs font-medium text-paper-600 hover:bg-paper-300"
        >
          <XCircle className="h-3 w-3" />
          取消
        </button>
      </div>
    </form>
  );
}

function VolumeRow({
  volume,
  onDelete,
}: {
  volume: Volume;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-paper-200 bg-paper-50 dark:border-paper-700 px-3 py-2 text-sm">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-paper-200 text-xs font-bold text-paper-700">
        {volume.volNumber}
      </span>
      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-2">
          {volume.isbn && (
            <span className="font-mono text-[10px] text-paper-500">
              {volume.isbn}
            </span>
          )}
          {volume.purchasePrice && (
            <span className="text-xs text-paper-700">
              {volume.purchasePrice} {volume.currency}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-[10px] text-paper-400">
          {volume.conditionGrade !== undefined && (
            <span>品相 {volume.conditionGrade}</span>
          )}
          {volume.purchaseDate && <span>{volume.purchaseDate}</span>}
        </div>
      </div>
      <button
        onClick={() => onDelete(volume.id)}
        className="rounded p-1 text-paper-400 transition-colors hover:bg-paper-200 hover:text-rose-600"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
