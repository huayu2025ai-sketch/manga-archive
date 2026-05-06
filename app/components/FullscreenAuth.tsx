"use client";

import { useState, useCallback, useEffect } from "react";
import { X, Loader2, BookOpen, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface FullscreenAuthProps {
  open: boolean;
  onClose: () => void;
  initialMode: "login" | "register";
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
}

export function FullscreenAuth({
  open,
  onClose,
  initialMode,
  onSignIn,
  onSignUp,
}: FullscreenAuthProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  // Sync mode when prop changes and handle enter animation
  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
      // Small delay for enter animation
      const timer = setTimeout(() => setVisible(true), 10);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [open, initialMode]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  const reset = useCallback(() => {
    setEmail("");
    setPassword("");
    setConfirm("");
    setError(null);
    setLoading(false);
  }, []);

  const handleClose = useCallback(() => {
    setVisible(false);
    setTimeout(() => {
      reset();
      onClose();
    }, 300);
  }, [reset, onClose]);

  const handleSwitchMode = useCallback((m: "login" | "register") => {
    setMode(m);
    setError(null);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!email.trim() || !password.trim()) {
        setError("请填写邮箱和密码");
        return;
      }

      if (mode === "register" && password !== confirm) {
        setError("两次输入的密码不一致");
        return;
      }

      setLoading(true);
      try {
        if (mode === "login") {
          await onSignIn(email.trim(), password);
        } else {
          await onSignUp(email.trim(), password);
        }
        handleClose();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "操作失败，请稍后重试"
        );
      } finally {
        setLoading(false);
      }
    },
    [mode, email, password, confirm, onSignIn, onSignUp, handleClose]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className={cn(
          "absolute inset-0 bg-paper-950/80 backdrop-blur-sm transition-opacity duration-300",
          visible ? "opacity-100" : "opacity-0"
        )}
        onClick={handleClose}
      />

      {/* Panel */}
      <div
        className={cn(
          "relative z-10 flex h-full w-full flex-col overflow-y-auto bg-paper-50 shadow-2xl transition-all duration-500 ease-out dark:bg-paper-900 sm:w-[480px] sm:ml-auto",
          visible ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
        )}
      >
        {/* Close button */}
        <div className="flex items-center justify-between px-6 pt-6 sm:px-8">
          <button
            onClick={handleClose}
            className="group flex items-center gap-1.5 text-xs font-medium text-paper-400 transition-colors hover:text-paper-700 dark:text-paper-500 dark:hover:text-paper-300"
          >
            <X className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            返回首页
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10">
          {/* Brand header */}
          <div className="mb-10">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-paper-800 text-paper-50 dark:bg-paper-100 dark:text-paper-900">
              <BookOpen className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h2 className="mb-1 text-xl font-bold text-paper-900 dark:text-paper-50">
              {mode === "login" ? "欢迎回来" : "创建账户"}
            </h2>
            <p className="text-xs text-paper-500 dark:text-paper-400">
              {mode === "login"
                ? "登录以管理你的漫画收藏"
                : "开始构建你的私人漫画档案馆"}
            </p>
          </div>

          {/* Mode switcher */}
          <div className="mb-6 inline-flex rounded-lg bg-paper-100 p-1 dark:bg-paper-800">
            <button
              onClick={() => handleSwitchMode("login")}
              className={cn(
                "flex-1 rounded-md px-4 py-2 text-xs font-medium transition-all",
                mode === "login"
                  ? "bg-paper-50 text-paper-900 shadow-sm dark:bg-paper-700 dark:text-paper-50"
                  : "text-paper-500 hover:text-paper-700 dark:text-paper-400 dark:hover:text-paper-300"
              )}
            >
              登录
            </button>
            <button
              onClick={() => handleSwitchMode("register")}
              className={cn(
                "flex-1 rounded-md px-4 py-2 text-xs font-medium transition-all",
                mode === "register"
                  ? "bg-paper-50 text-paper-900 shadow-sm dark:bg-paper-700 dark:text-paper-50"
                  : "text-paper-500 hover:text-paper-700 dark:text-paper-400 dark:hover:text-paper-300"
              )}
            >
              注册
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-rose-50 px-3 py-2.5 text-xs text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-paper-700 dark:text-paper-300">
                邮箱
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-paper-200 bg-paper-50 px-3.5 py-2.5 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none dark:border-paper-700 dark:bg-paper-800 dark:text-paper-100 dark:focus:border-paper-500"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-paper-700 dark:text-paper-300">
                密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-paper-200 bg-paper-50 px-3.5 py-2.5 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none dark:border-paper-700 dark:bg-paper-800 dark:text-paper-100 dark:focus:border-paper-500"
                required
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-paper-700 dark:text-paper-300">
                  确认密码
                </label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-paper-200 bg-paper-50 px-3.5 py-2.5 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none dark:border-paper-700 dark:bg-paper-800 dark:text-paper-100 dark:focus:border-paper-500"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={cn(
                "group flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium transition-all",
                loading
                  ? "bg-paper-200 text-paper-400 dark:bg-gray-700 dark:text-gray-400"
                  : "bg-paper-800 text-paper-50 hover:bg-paper-900 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-white dark:hover:text-gray-900"
              )}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === "login" ? "登录" : "创建账户"}</span>
              {!loading && (
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-[1px] flex-1 bg-paper-200 dark:bg-paper-700" />
            <span className="text-[10px] text-paper-400 dark:text-paper-500">
              或
            </span>
            <div className="h-[1px] flex-1 bg-paper-200 dark:bg-paper-700" />
          </div>

          {/* Switch prompt */}
          <p className="text-center text-xs text-paper-500 dark:text-paper-400">
            {mode === "login" ? (
              <>
                还没有账户？{" "}
                <button
                  onClick={() => handleSwitchMode("register")}
                  className="font-medium text-paper-800 underline-offset-2 hover:underline dark:text-paper-300"
                >
                  免费注册
                </button>
              </>
            ) : (
              <>
                已有账户？{" "}
                <button
                  onClick={() => handleSwitchMode("login")}
                  className="font-medium text-paper-800 underline-offset-2 hover:underline dark:text-paper-300"
                >
                  直接登录
                </button>
              </>
            )}
          </p>
        </div>

        {/* Footer quote */}
        <div className="border-t border-paper-200 px-6 py-5 dark:border-paper-800 sm:px-10">
          <p className="text-[11px] italic leading-relaxed text-paper-400 dark:text-paper-500">
            「每一卷漫画，都是一段值得被珍藏的记忆。」
          </p>
        </div>
      </div>
    </div>
  );
}
