"use client";

import { useState, useCallback } from "react";
import { BookOpen, Library, BarChart3, Search, Shield } from "lucide-react";
import { Series } from "@/app/types";
import { cn } from "@/lib/utils";
import { FullscreenAuth } from "./FullscreenAuth";

/* ─── Demo shelf data: curated subset of classics ─── */
const demoBooks: Pick<Series, "id" | "title" | "author" | "spineColor" | "spineWidth" | "versionType" | "acquiredVolumes" | "totalVolumes">[] = [
  { id: "l1", title: "火凤燎原", author: "陈某", spineColor: "from-amber-900 to-amber-950", spineWidth: 32, versionType: "单行本", acquiredVolumes: 62, totalVolumes: 78 },
  { id: "l2", title: "浪客行", author: "井上雄彦", spineColor: "from-stone-800 to-stone-900", spineWidth: 48, versionType: "完全版", acquiredVolumes: 37, totalVolumes: 37 },
  { id: "l3", title: "灌篮高手", author: "井上雄彦", spineColor: "from-red-900 to-red-950", spineWidth: 52, versionType: "完全版", acquiredVolumes: 24, totalVolumes: 24 },
  { id: "l4", title: "怪物", author: "浦泽直树", spineColor: "from-slate-800 to-slate-900", spineWidth: 56, versionType: "完全版", acquiredVolumes: 9, totalVolumes: 9 },
  { id: "l5", title: "20世纪少年", author: "浦泽直树", spineColor: "from-orange-900 to-orange-950", spineWidth: 44, versionType: "完全版", acquiredVolumes: 10, totalVolumes: 12 },
  { id: "l6", title: "竹光侍", author: "松本大洋", spineColor: "from-zinc-800 to-zinc-900", spineWidth: 36, versionType: "新装版", acquiredVolumes: 8, totalVolumes: 8 },
  { id: "l7", title: "幽游白书", author: "富坚义博", spineColor: "from-green-900 to-green-950", spineWidth: 50, versionType: "完全版", acquiredVolumes: 15, totalVolumes: 15 },
  { id: "l8", title: "烙印勇士", author: "三浦建太郎", spineColor: "from-stone-950 to-black", spineWidth: 72, versionType: "大漫版", acquiredVolumes: 35, totalVolumes: 42 },
  { id: "l9", title: "死亡笔记", author: "大场鸫 / 小畑健", spineColor: "from-neutral-900 to-black", spineWidth: 24, versionType: "文库版", acquiredVolumes: 7, totalVolumes: 7 },
  { id: "l10", title: "乒乓", author: "松本大洋", spineColor: "from-yellow-900 to-yellow-950", spineWidth: 38, versionType: "新装版", acquiredVolumes: 2, totalVolumes: 2 },
  { id: "l11", title: "来自深渊", author: "土笔章人", spineColor: "from-cyan-900 to-cyan-950", spineWidth: 26, versionType: "单行本", acquiredVolumes: 10, totalVolumes: 12 },
  { id: "l12", title: "电锯人", author: "藤本树", spineColor: "from-red-950 to-black", spineWidth: 24, versionType: "单行本", acquiredVolumes: 14, totalVolumes: 15 },
];

/* ─── Spine component ─── */
function DemoSpine({
  book,
  index,
}: {
  book: (typeof demoBooks)[number];
  index: number;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="group relative flex flex-col items-center"
      style={{ width: book.spineWidth }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Spine body */}
      <div
        className={cn(
          "relative flex h-[220px] cursor-pointer items-center justify-center overflow-hidden rounded-sm bg-gradient-to-b shadow-spine transition-all duration-500 ease-out",
          book.spineColor,
          hovered
            ? "shadow-spine-hover -translate-y-3 scale-[1.02]"
            : "translate-y-0 scale-100"
        )}
        style={{ width: book.spineWidth }}
      >
        {/* Spine texture lines */}
        <div className="absolute inset-0 opacity-20">
          <div className="h-full w-[1px] bg-white/30" style={{ marginLeft: "20%" }} />
          <div className="h-full w-[1px] bg-white/20" style={{ marginLeft: "80%" }} />
        </div>

        {/* Vertical title */}
        <span
          className="select-none text-[11px] font-medium tracking-wider text-white/90 writing-vertical"
          style={{
            textShadow: "0 1px 2px rgba(0,0,0,0.4)",
            fontFamily: "'Noto Sans TC', sans-serif",
          }}
        >
          {book.title}
        </span>

        {/* Author at bottom */}
        <span className="absolute bottom-3 text-[8px] tracking-widest text-white/50 writing-vertical">
          {book.author.split(" / ")[0]}
        </span>
      </div>

      {/* Hover tooltip */}
      <div
        className={cn(
          "pointer-events-none absolute -top-14 left-1/2 z-20 w-max -translate-x-1/2 rounded-md bg-paper-800 px-3 py-1.5 text-xs text-paper-50 shadow-lg transition-all duration-300",
          hovered
            ? "translate-y-0 opacity-100"
            : "translate-y-2 opacity-0"
        )}
      >
        <div className="font-medium">{book.title}</div>
        <div className="mt-0.5 text-[10px] text-paper-400">
          {book.versionType} · {book.acquiredVolumes}/{book.totalVolumes}卷
        </div>
        {/* tooltip arrow */}
        <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-paper-800" />
      </div>

      {/* Shelf shadow under spine */}
      <div
        className={cn(
          "mt-1 h-[3px] rounded-full bg-black/10 blur-[2px] transition-all duration-500",
          hovered ? "w-[120%] opacity-30" : "w-full opacity-20"
        )}
      />
    </div>
  );
}

/* ─── Feature card ─── */
function Feature({
  icon: Icon,
  title,
  desc,
}: {
  icon: React.ElementType;
  title: string;
  desc: string;
}) {
  return (
    <div className="group flex flex-col items-center text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-paper-200 text-paper-700 transition-colors group-hover:bg-gray-800 group-hover:text-gray-100 dark:bg-paper-800 dark:text-paper-400 dark:group-hover:bg-gray-100 dark:group-hover:text-gray-900">
        <Icon className="h-5 w-5" strokeWidth={1.5} />
      </div>
      <h3 className="mb-1.5 text-sm font-semibold text-paper-900 dark:text-paper-100">
        {title}
      </h3>
      <p className="max-w-[200px] text-xs leading-relaxed text-paper-500 dark:text-paper-400">
        {desc}
      </p>
    </div>
  );
}

/* ─── Main landing page ─── */
interface LandingPageProps {
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
}

export function LandingPage({ onSignIn, onSignUp }: LandingPageProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  const openLogin = useCallback(() => {
    setAuthMode("login");
    setAuthOpen(true);
  }, []);

  const openRegister = useCallback(() => {
    setAuthMode("register");
    setAuthOpen(true);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-paper-50 dark:bg-paper-950">
      {/* ── Subtle background gradient ── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper-200/50 blur-[120px] dark:bg-paper-800/30" />
      </div>

      {/* ── Top navigation ── */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-paper-800 text-paper-50 dark:bg-paper-100 dark:text-paper-900">
            <BookOpen className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <span className="text-sm font-bold tracking-tight text-paper-900 dark:text-paper-100">
            MangaArchive
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={openLogin}
            className="hidden rounded-lg px-4 py-2 text-xs font-medium text-paper-600 transition-colors hover:text-paper-900 dark:text-paper-400 dark:hover:text-paper-100 sm:inline"
          >
            登录
          </button>
          <button
            onClick={openRegister}
            className="rounded-lg bg-paper-800 px-4 py-2 text-xs font-medium text-paper-50 shadow-sm transition-all hover:bg-paper-900 hover:shadow-md dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-white dark:hover:text-gray-900"
          >
            开始使用
          </button>
        </div>
      </nav>

      {/* ── Hero section ── */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pt-4 pb-16 sm:px-10">
        {/* Brand tagline */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-paper-200 bg-paper-100/80 px-3 py-1 text-[10px] font-medium tracking-wider text-paper-500 uppercase backdrop-blur-sm dark:border-paper-700 dark:bg-paper-800/50 dark:text-paper-400">
            <Library className="h-3 w-3" />
            私人漫画数字档案馆
          </div>
          <h1 className="mb-4 text-3xl font-bold tracking-tight text-paper-900 sm:text-4xl dark:text-paper-50">
            为藏书家打造的
            <br />
            <span className="text-paper-500 dark:text-paper-400">漫画管理系统</span>
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-paper-500 dark:text-paper-400">
            纯粹、极速的港台漫画收藏管理工具。记录每一卷的状态、位置与回忆，
            让你的书架在数字世界中获得秩序。
          </p>
        </div>

        {/* CTA buttons */}
        <div className="mb-14 flex items-center gap-3">
          <button
            onClick={openRegister}
            className="rounded-xl bg-paper-800 px-6 py-3 text-sm font-medium text-paper-50 shadow-lg shadow-paper-800/20 transition-all hover:bg-paper-900 hover:shadow-xl hover:shadow-paper-800/30 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-white dark:hover:text-gray-900"
          >
            免费注册
          </button>
          <button
            onClick={openLogin}
            className="rounded-xl border border-paper-200 bg-paper-50 px-6 py-3 text-sm font-medium text-paper-700 transition-all hover:border-paper-300 hover:bg-paper-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-100"
          >
            已有账号登录
          </button>
        </div>

        {/* ── Demo bookshelf ── */}
        <div className="relative w-full max-w-3xl">
          {/* Shelf board top */}
          <div className="h-2 rounded-t-sm bg-gradient-to-b from-paper-300 to-paper-400 dark:from-paper-600 dark:to-paper-700" />

          {/* Books container */}
          <div className="relative flex items-end justify-center gap-[2px] bg-paper-100/50 px-4 py-6 backdrop-blur-sm dark:bg-paper-900/30">
            {/* Left bookend */}
            <div className="mr-1 h-[210px] w-2 rounded-sm bg-paper-300 dark:bg-paper-700" />

            {demoBooks.map((book, i) => (
              <DemoSpine key={book.id} book={book} index={i} />
            ))}

            {/* Right bookend */}
            <div className="ml-1 h-[210px] w-2 rounded-sm bg-paper-300 dark:bg-paper-700" />
          </div>

          {/* Shelf board bottom */}
          <div className="h-3 rounded-b-sm bg-gradient-to-b from-paper-400 to-paper-300 shadow-md dark:from-paper-700 dark:to-paper-600" />

          {/* Shelf front face */}
          <div className="h-2 bg-paper-400 dark:bg-paper-600" />

          {/* Subtle reflection */}
          <div className="h-8 bg-gradient-to-b from-paper-300/20 to-transparent dark:from-paper-700/20" />
        </div>

        {/* Scroll indicator */}
        <div className="mt-8 flex flex-col items-center gap-1 text-paper-400">
          <span className="text-[10px] tracking-widest uppercase">向下探索</span>
          <div className="h-6 w-[1px] bg-paper-300 dark:bg-paper-600" />
        </div>
      </main>

      {/* ── Features section ── */}
      <section className="relative z-10 border-t border-paper-200 bg-paper-100/50 px-6 py-16 dark:border-paper-800 dark:bg-paper-900/30 sm:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <h2 className="mb-2 text-lg font-bold text-paper-900 dark:text-paper-100">
              为真正的藏书家设计
            </h2>
            <p className="text-xs text-paper-500 dark:text-paper-400">
              每一个细节都为了让你的收藏管理更轻松
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <Feature
              icon={Library}
              title="书架模式"
              desc="模拟真实书架的竖排书脊浏览，一眼找到目标"
            />
            <Feature
              icon={Search}
              title="极速检索"
              desc="Command Palette 全局搜索，键盘流操作"
            />
            <Feature
              icon={BarChart3}
              title="状态追踪"
              desc="拆封、书腰、黄斑、品相，记录每一处细节"
            />
            <Feature
              icon={Shield}
              title="数据安全"
              desc="Supabase 云端同步，多设备无缝衔接"
            />
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-paper-200 px-6 py-6 text-center dark:border-paper-800">
        <p className="text-[11px] text-paper-400">
          MangaArchive — 纯粹、极速的私人漫画数字档案馆
        </p>
      </footer>

      {/* ── Fullscreen auth overlay ── */}
      <FullscreenAuth
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
        onSignIn={onSignIn}
        onSignUp={onSignUp}
      />
    </div>
  );
}
