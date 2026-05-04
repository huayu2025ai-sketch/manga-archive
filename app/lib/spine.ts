import { Series } from "@/app/types";

// 版本类型 → 书脊高度 (px)
export const versionHeightMap: Record<Series["versionType"], number> = {
  文库版: 260,
  单行本: 300,
  新装版: 320,
  爱藏版: 340,
  完全版: 360,
  大漫版: 380,
};

// 颜色池
export const colorPool = [
  "from-red-900 to-red-950",
  "from-orange-900 to-orange-950",
  "from-amber-900 to-amber-950",
  "from-yellow-900 to-yellow-950",
  "from-green-900 to-green-950",
  "from-emerald-900 to-emerald-950",
  "from-teal-900 to-teal-950",
  "from-cyan-900 to-cyan-950",
  "from-sky-900 to-sky-950",
  "from-blue-900 to-blue-950",
  "from-indigo-900 to-indigo-950",
  "from-violet-900 to-violet-950",
  "from-purple-900 to-purple-950",
  "from-fuchsia-900 to-fuchsia-950",
  "from-pink-900 to-pink-950",
  "from-rose-900 to-rose-950",
  "from-stone-800 to-stone-900",
  "from-zinc-800 to-zinc-900",
  "from-neutral-900 to-black",
  "from-slate-800 to-slate-900",
];

export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getSpineColor(tags: string[]): string {
  if (tags.length === 0) return "from-stone-800 to-stone-900";
  const firstTag = tags[0];
  const index = hashString(firstTag) % colorPool.length;
  return colorPool[index];
}

export function getSpineHeight(versionType: Series["versionType"]): number {
  return versionHeightMap[versionType] || 260;
}

// 版本类型 → 书脊基础厚度 (px)
const versionBaseWidthMap: Record<Series["versionType"], number> = {
  文库版: 16,
  单行本: 18,
  新装版: 20,
  完全版: 24,
  爱藏版: 26,
  大漫版: 28,
};

export function getSpineWidth(
  versionType: Series["versionType"],
  totalVolumes: number
): number {
  const base = versionBaseWidthMap[versionType] || 18;
  return Math.min(base + totalVolumes * 2, 80);
}
