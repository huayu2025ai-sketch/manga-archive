"use client";

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { ToastItem } from "@/app/hooks/useToast";
import { cn } from "@/lib/utils";

interface ToastProps {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastProps) {
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItemComponent key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

function ToastItemComponent({
  toast,
  onRemove,
}: {
  toast: ToastItem;
  onRemove: (id: string) => void;
}) {
  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
    error: <AlertCircle className="h-4 w-4 text-rose-600" />,
    info: <Info className="h-4 w-4 text-paper-600" />,
  };

  const borders = {
    success: "border-emerald-200 dark:border-emerald-800",
    error: "border-rose-200 dark:border-rose-800",
    info: "border-paper-300",
  };

  return (
    <div
      className={cn(
        "flex w-72 items-center gap-3 rounded-lg border bg-paper-50 px-4 py-3 shadow-lg",
        "animate-in slide-in-from-bottom-2 fade-in duration-200",
        "dark:bg-paper-900",
        borders[toast.type]
      )}
    >
      {icons[toast.type]}
      <span className="flex-1 text-sm text-paper-800 dark:text-paper-100">{toast.message}</span>
      <button
        onClick={() => onRemove(toast.id)}
        className="rounded p-0.5 text-paper-400 transition-colors hover:bg-paper-200 hover:text-paper-700 dark:hover:bg-paper-800 dark:hover:text-paper-200"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
