"use client";

import { useState, useCallback } from "react";
import { X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
}

export function AuthModal({ open, onClose, onSignIn, onSignUp }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setEmail("");
    setPassword("");
    setConfirm("");
    setError(null);
    setLoading(false);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const handleSwitchMode = useCallback(
    (m: "login" | "register") => {
      setMode(m);
      setError(null);
    },
    []
  );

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
    <>
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="fixed left-1/2 top-[15%] z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-xl bg-paper-50 shadow-2xl ring-1 ring-paper-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-paper-200 px-5 py-4">
          <h2 className="text-base font-semibold text-paper-900">
            {mode === "login" ? "登录" : "注册"}
          </h2>
          <button
            onClick={handleClose}
            className="rounded-md p-1.5 text-paper-500 hover:bg-paper-200 hover:text-paper-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-paper-200 px-5">
          <button
            onClick={() => handleSwitchMode("login")}
            className={cn(
              "border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
              mode === "login"
                ? "border-paper-800 text-paper-900"
                : "border-transparent text-paper-500 hover:text-paper-700"
            )}
          >
            登录
          </button>
          <button
            onClick={() => handleSwitchMode("register")}
            className={cn(
              "border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
              mode === "register"
                ? "border-paper-800 text-paper-900"
                : "border-transparent text-paper-500 hover:text-paper-700"
            )}
          >
            注册
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
          {error && (
            <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-paper-700">
              邮箱
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-paper-700">
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
              required
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-paper-700">
                确认密码
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-paper-300 bg-paper-50 dark:border-paper-600 px-3 py-2 text-sm text-paper-900 placeholder:text-paper-400 focus:border-paper-500 focus:outline-none"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={cn(
              "flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors",
              loading
                ? "bg-paper-200 text-paper-400 dark:bg-paper-800 dark:text-paper-500"
                : "bg-paper-800 text-paper-50 hover:bg-paper-900 dark:bg-paper-800 dark:text-paper-100 dark:hover:bg-paper-700"
            )}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{mode === "login" ? "登录" : "注册"}</span>
          </button>
        </form>
      </div>
    </>
  );
}
