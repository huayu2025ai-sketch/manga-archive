# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 常用命令

```bash
npm run dev    # 启动开发服务器 (http://localhost:3000)
npm run build  # 生产构建（next.config.js 配置 output: "standalone"，Docker 镜像依赖此产物）
npm run start  # 启动生产服务器
npm run lint   # ESLint 检查
```

> 本项目未配置测试框架（无 Jest / Vitest / Playwright）。

**数据库初始化**（Supabase SQL Editor 按顺序执行）：
1. `database/schema.sql` — 建表、RLS、触发器
2. `database/seed.sql` — Demo 数据（`user_id IS NULL`，所有认证用户可见）
3. `database/storage.sql` — 创建 `covers` 公开 bucket 及存储策略

**环境变量**：复制 `.env.local.example` 为 `.env.local`，填入 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`。

**Docker 部署**：
```bash
docker compose build --no-cache
docker compose up -d
```

`run.sh`（已 `.gitignore`）封装了开发与 Docker 生命周期；非必须，但可用 `./run.sh docker-start | docker-stop | docker-restart`。

> ⚠️ **`NEXT_PUBLIC_*` 是构建时常量**：Dockerfile 在 builder 阶段通过 `ARG` 注入并烘焙进 client bundle。修改 Supabase URL/Key 后必须 `--no-cache` 重建镜像，仅改 container env 不会生效。
>
> `docker-compose.yml` 默认接入外部网络 `npm-network`（供 Nginx Proxy Manager 反向代理）；无 NPM 时需自行调整。

## 技术栈

- **前端框架**: Next.js 14 (App Router)，`app/page.tsx` 为唯一页面
- **样式**: Tailwind CSS，自定义 `paper-*` 色板（CSS 变量定义在 `app/globals.css`，亮/暗模式 class 切换）和 `spine`/`cover` 阴影
- **数据库**: Supabase (PostgreSQL + Auth + Storage)，client 在 `lib/supabase.ts`
- **虚拟滚动**: TanStack Virtual (`@tanstack/react-virtual`)
- **字体**: Noto Sans TC（繁体中文），通过 Google Fonts 在 `layout.tsx` 加载

## 架构要点

### 目录划分
- `lib/`（根目录）：跨页面的框架级胶水 —— Supabase client、`cn()` 类名合并工具
- `app/lib/`：应用域逻辑 —— `api.ts`（CRUD + 命名转换）、`spine.ts`（书脊视觉数学）、`tags.ts`（预设标签池）
- 路径别名 `@/*` → 项目根目录（见 `tsconfig.json`），统一使用 `@/` 前缀

### 数据模型
- `Series`（作品）：标题、作者、出版社、版本类型（单行本/完全版/新装版/文库版/爱藏版/大漫版）、收藏状态、卷数、`physical`（拆封/书腰/首刷礼/黄斑等级 0–5）、`location`（书柜/层/格 三维坐标）
- `Volume`（卷册）：属于 Series，记录 ISBN、购入价格、品相 0–5、购入日期
- 类型定义在 `app/types/index.ts`；DB Schema 在 `database/schema.sql`，含 `updated_at` 触发器

### 数据流与状态管理
- `app/page.tsx` 是全局状态中心，所有 Series 数据以 `useState` 维护，无 Redux/Zustand
- **乐观更新**：`handleUpdateSeries` / `handleAddSeries` / `handleDeleteSeries` / `handleImportSeries` 先改本地 state，再异步 `app/lib/api.ts` 同步到 Supabase；同步失败 Toast 报错，UI **不自动回滚**
- **Auth 触发重载**：`fetchSeries()` 的 `useEffect` 依赖 `user?.id`，登录/登出会重新拉取，避免 demo 数据与用户数据混淆
- **Supabase 降级**：`lib/supabase.ts` 在环境变量缺失时导出 `null`；`fetchSeries()` 返回 `null` 后 `page.tsx` 降级到 `app/data/mock.ts`
- **SSR/Hydration**：`page.tsx` 用 `mounted` flag 避免 SSR/客户端不一致；未认证显示 `LandingPage`，已认证显示主应用

### 命名转换
`app/lib/api.ts` 中 `fromDb()` / `toDb()` 负责 DB snake_case 与前端 camelCase 双向转换。**新增字段时必须同步更新这两个函数和 `app/types/index.ts`**，否则字段会静默丢失（`toDb` 用 `undefined` 判断决定是否写入）。

### 视图模式与视觉系统
- `SpineMode`：书脊视图，高密度垂直排列；尺寸由 `app/lib/spine.ts` 的 `versionHeightMap` / `versionBaseWidthMap` 决定（修改版本类型布局**只改这里**）
- `CoverWall`：封面墙，瀑布流布局，大/中/小三档
- `AuditMode`：纯文字审计列表，按 标题/作者/卷数/成本 排序
- 三视图共享 `sortedSeries`（在 `page.tsx` 中 `useMemo`）

### RLS 与权限策略
- 所有表开启 Row Level Security
- `user_id IS NULL` 的记录为 Demo 数据，所有认证用户可读不可写
- 认证用户只能读写 `user_id = auth.uid()` 的自有数据
- `database/storage.sql` 为 `covers` bucket 配置上传/读取/删除策略

### 交互
- `Cmd/Ctrl+K` 打开 `CommandPalette`，支持模式切换、作品检索、新增录入
- 类名拼接统一用 `cn()`（`lib/utils.ts`，基于 `clsx + tailwind-merge`），勿手拼字符串
