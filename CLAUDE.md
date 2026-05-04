# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 常用命令

```bash
npm run dev    # 启动开发服务器 (http://localhost:3000)
npm run build  # 生产构建
npm run start  # 启动生产服务器
npm run lint   # ESLint 检查
```

**数据库初始化**（Supabase SQL Editor 按顺序执行）：
1. `database/schema.sql` — 建表、RLS、触发器
2. `database/seed.sql` — Demo 数据（`user_id IS NULL`，所有认证用户可见）
3. `database/storage.sql` — 创建 `covers` 公开 bucket 及存储策略

**环境变量**：复制 `.env.local.example` 为 `.env.local`，填入 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`。

**Docker 部署**：
```bash
./run.sh docker-start   # 构建并启动（依赖 .env.local，接入外部 npm-network）
./run.sh docker-stop    # 停止容器
./run.sh docker-restart # 重建并重启
```
或手动：
```bash
docker compose build --no-cache
docker compose up -d
```

> 默认 `docker-compose.yml` 使用外部网络 `npm-network`（供 Nginx Proxy Manager 反向代理）。若无 NPM，使用 `docker-compose.nginx.yml`（自带 nginx）。

> 本项目未配置测试框架（无 Jest / Vitest / Playwright）。

## 技术栈

- **前端框架**: Next.js 14 (App Router)，`page.tsx` 为唯一页面
- **样式**: Tailwind CSS，自定义 `paper-*` 色板（CSS 变量，支持亮/暗模式）和 `spine`/`cover` 阴影
- **数据库**: Supabase (PostgreSQL)，client 在 `lib/supabase.ts`
- **虚拟滚动**: TanStack Virtual (`@tanstack/react-virtual`)
- **字体**: Noto Sans TC（繁体中文），通过 Google Fonts 在 `layout.tsx` 加载

## 架构要点

### 数据模型
- `Series`（作品）: 标题、作者、出版社、版本类型（单行本/完全版/新装版/文库版/爱藏版/大漫版）、收藏状态、卷数、物理状态、存放位置
- `Volume`（卷册）: 属于 Series，记录 ISBN、购入价格、品相（0–5 级）、购入日期
- 数据库 Schema 在 `database/schema.sql`，包含 `updated_at` 自动更新触发器

### 数据流与状态管理
- `app/page.tsx` 是全局状态中心，所有 Series 数据以 `useState` 维护
- **乐观更新**：`handleUpdateSeries` / `handleAddSeries` / `handleDeleteSeries` 先修改本地 state，再异步调用 `app/lib/api.ts` 同步到 Supabase；同步失败时 Toast 报错，但 UI 不会自动回滚
- **Supabase 降级**：`lib/supabase.ts` 在环境变量缺失时导出 `null`，此时 `page.tsx` 的 `fetchSeries()` 返回 `null`，页面降级使用 `app/data/mock.ts` 的模拟数据
- **SSR/Hydration**：`page.tsx` 用 `mounted` flag 避免 SSR 与客户端状态不一致；未认证用户显示 `LandingPage`，已认证显示主应用

### 命名转换
`app/lib/api.ts` 中 `fromDb()` / `toDb()` 负责数据库 snake_case 与前端 camelCase 的双向转换。新增字段时必须同时更新这两个函数和 `app/types/index.ts`。

### 物理坐标系统
每套书支持三维坐标定位，解决多仓位藏书管理：
- `shelf`: 书柜/箱体名称（如 "书柜A"、"防潮箱01"）
- `layer`: 层
- `grid`: 格

### RLS 与权限策略
- 所有表开启 Row Level Security
- `user_id IS NULL` 的记录为 Demo 数据，所有认证用户可读
- 认证用户只能读写 `user_id = auth.uid()` 的自有数据
- `database/storage.sql` 为 `covers` bucket 配置上传/读取/删除策略

### 工具函数
`lib/utils.ts` 导出 `cn(...inputs)`，基于 `clsx` + `tailwind-merge` 处理条件类名合并。所有组件的类名拼接应优先使用 `cn()`。

### 路径别名
`tsconfig.json` 配置 `"@/*": ["./*"]`，项目内引用统一使用 `@/` 前缀。

### 视图模式
- `SpineMode`: 书脊视图，高密度垂直排列，模拟真实书架
- `CoverWall`: 封面墙，瀑布流布局，支持大/中/小三种尺寸切换
- `AuditMode`: 审计模式，纯文字列表，支持按标题/作者/卷数/成本排序
