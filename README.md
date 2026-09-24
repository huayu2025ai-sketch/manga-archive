# MangaArchive

私人港台漫画数字档案馆。三种视图（书脊 / 封面墙 / 审计）切换浏览，追踪购入状态、阅读进度、物理状态及多仓位坐标，并支持逐卷登记卷册明细与封面图。

单一页面应用（`app/page.tsx`），数据存于 Supabase（PostgreSQL + Auth + Storage），未配置 Supabase 时自动降级到内置 Demo 数据。

## 功能

- **三种视图模式**
  - 书脊模式：高密度垂直排列，模拟真实书架；按版本类型 + 卷数计算书脊厚度，用 `ResizeObserver` 自动装箱换层
  - 封面墙：瀑布流展示（TanStack Virtual 虚拟滚动），支持大 / 中 / 小尺寸切换
  - 审计模式：纯文字虚拟滚动列表，可按 标题 / 作者关键字 与 版本 / 购入状态 / 阅读状态 筛选，按 标题 / 作者 / 卷数 / 成本 排序，底部按币种汇总成本
- **版本管理**：单行本、完全版、新装版、文库版、爱藏版、大漫版
- **状态追踪**：购入状态（预订中 / 已到货 / 寻找中）、阅读状态（未读 / 阅读中 / 已读完 / 计划重温）、物理状态（拆封 / 书腰 / 首刷礼 / 黄斑等级 0–5）
- **物理坐标**：书柜 / 箱体 → 层 → 格 三维定位
- **卷册明细**：逐卷登记卷号、ISBN、购入价格 + 币种（TWD / HKD / CNY）、品相 0–5、购入日期
- **封面管理**：填写外链 URL，或上传图片到 Supabase Storage 的 `covers` 公开 bucket
- **批量导入 / 导出**：审计视图一键导出 CSV（带 BOM，Excel 可直接打开）；导入支持粘贴本系统导出的 CSV（`书名,作者,出版社,版本,…` 表头）或同结构的 JSON 数组，解析后预览再确认
- **Command Palette**：`Cmd / Ctrl + K` 检索作品（标题 / 作者 / 出版社 / 标签）、切换视图、快速录入，`↑↓` + `↵` 键盘导航
- **主题切换**：浅色 / 深色 / 跟随系统三档，持久化到 `localStorage`；`layout.tsx` 内联脚本在首帧前解析主题，避免闪烁
- **账号体系**：Supabase Auth 邮箱注册 / 登录，注册后需查收验证邮件；未登录展示 Landing Page
- **乐观更新**：录入 / 修改 / 删除 / 导入先改本地 state，再异步同步 Supabase，失败以 Toast 提示；离线或未配置 Supabase 时降级到内置 Mock 数据

## 技术栈

- Next.js 14（App Router）+ TypeScript（strict）
- Tailwind CSS + 自定义 `paper-*` 色板与 `spine` / `cover` 阴影（CSS 变量定义在 `app/globals.css`，`darkMode: "class"` 切换，另有 `shelf-*` 书柜木质配色）
- Supabase（PostgreSQL + Auth + Storage），client 在 `lib/supabase.ts`
- TanStack Virtual（审计视图 / 封面墙虚拟滚动）
- lucide-react 图标、clsx + tailwind-merge（`cn()`）
- Noto Sans TC（Google Fonts 加载，繁体中文，`lang="zh-Hant"`）

## 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local，填入 Supabase 配置

# 3. 初始化数据库（Supabase SQL Editor 依次执行）
#    database/schema.sql → database/seed.sql → database/storage.sql

# 4. 启动开发服务器
npm run dev
# 访问 http://localhost:3000
```

常用命令：

```bash
npm run dev     # 开发服务器
npm run build   # 生产构建（输出 standalone，Docker 依赖）
npm run start   # 启动生产服务器
npm run lint    # ESLint
```

> 项目未配置测试框架。
>
> 仓库根目录的 `run.sh` 已被 `.gitignore` 忽略；若本地存在，可用 `./run.sh {start|stop|restart|status|docker-start|docker-stop|docker-restart}` 封装上述流程。

## Docker 部署

```bash
# 1. 配置环境变量
cp .env.local.example .env

# 2. 构建并启动
docker compose build --no-cache
docker compose up -d
```

> ⚠️ **`NEXT_PUBLIC_*` 是构建时常量**：Dockerfile 在 builder 阶段读取 `ARG` 并烘焙进 client bundle。**修改 Supabase URL/Key 后必须 `--no-cache` 重建镜像**，仅改 container env 不会生效。

镜像基于 `node:20-alpine`，产物为 Next.js `standalone` 输出，以非 root 用户 `nextjs` 运行，监听 3000 端口；`docker-compose.yml` 内置 healthcheck（`wget` 请求 `/`，30s 间隔）。

Compose 同时会启动 `supabase-keepalive` 保活容器（`keepalive/`，alpine + curl），每 12 小时向 Supabase 的 `series` 表发起一次只读请求，降低 Free Plan 项目因长期低活跃而被暂停的概率。请确保 `docker compose` 使用的 `.env` 文件中包含 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`；如果配置写在 `.env.local`，请使用 `docker compose --env-file .env.local ...` 启动。

```bash
docker compose up -d --build
docker compose logs -f supabase-keepalive
```

> `docker-compose.yml` 默认接入外部网络 `npm-network`（供 Nginx Proxy Manager 反向代理），不另外映射宿主机端口。无 NPM 时，请删除 `networks` 段或改用自建网络，并自行添加 `ports` 映射。

### Vercel 部署

项目包含 Vercel Cron 保活接口：`/api/cron/supabase-keepalive`。在 Vercel Production 环境配置以下变量后重新部署：

| 变量 | 说明 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 匿名密钥 |
| `CRON_SECRET` | 用于验证 Cron 请求的随机密钥 |

`vercel.json` 会配置每天 03:00 UTC（北京时间 11:00）执行一次。接口校验 `Authorization: Bearer <CRON_SECRET>`，失败返回 401。Cron 只在 Production 部署中执行；Vercel Hobby 方案的定时任务最低间隔为每天一次。

## 环境变量

| 变量 | 用途 | 说明 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 应用 / 保活 | Supabase 项目 URL，缺失时应用降级到 Mock 数据 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 应用 / 保活 | Supabase 匿名密钥，缺失时应用降级到 Mock 数据 |
| `CRON_SECRET` | Vercel Cron | 校验 `/api/cron/supabase-keepalive` 的 Bearer Token |
| `IMAGE_TAG` | Docker Compose | 镜像标签（默认 `latest`） |

## 数据库

- `database/schema.sql`：`series` / `volumes` 表结构、RLS 策略、`updated_at` 触发器
- `database/seed.sql`：Demo 数据（`user_id IS NULL`，所有认证用户可读）
- `database/storage.sql`：`covers` 公开 bucket 及上传 / 读取 / 删除策略

所有表强制 RLS：认证用户只能读写 `user_id = auth.uid()` 的自有数据，`user_id IS NULL` 的记录为 Demo 数据（所有认证用户可读、不可写）。

## 项目结构

```
manga-archive/
├── app/
│   ├── page.tsx                  # 唯一页面，全局状态中心（乐观更新、排序、视图切换）
│   ├── layout.tsx                # 根布局：Noto Sans TC、主题防闪烁内联脚本、ThemeProvider
│   ├── globals.css               # paper-* / shelf-* CSS 变量（亮 / 暗）
│   ├── types/index.ts            # Series / Volume / 视图与排序类型
│   ├── data/mock.ts              # 20 部作品的 Demo 数据（未配置 Supabase 时使用）
│   ├── lib/
│   │   ├── api.ts                # Supabase CRUD + camelCase/snake_case 命名转换 + 封面上传
│   │   ├── spine.ts              # 书脊颜色 / 高度 / 厚度映射
│   │   └── tags.ts               # 预设标签池
│   ├── hooks/                    # useAuth（Supabase 会话）、useToast
│   ├── components/
│   │   ├── SpineMode.tsx         # 书脊视图（装箱布局，非虚拟滚动）
│   │   ├── CoverWall.tsx         # 封面墙（TanStack Virtual）
│   │   ├── AuditMode.tsx         # 审计列表（虚拟滚动、筛选、CSV 导出）
│   │   ├── DetailPanel.tsx       # 详情面板：编辑字段、封面、卷册明细增删
│   │   ├── AddSeriesModal.tsx    # 录入表单 + 封面上传
│   │   ├── ImportModal.tsx       # CSV / JSON 粘贴导入
│   │   ├── CommandPalette.tsx    # Cmd/Ctrl+K 命令面板
│   │   ├── LandingPage.tsx / FullscreenAuth.tsx / AuthModal.tsx  # 登录注册
│   │   ├── ThemeProvider.tsx / ThemeToggle.tsx                   # 主题
│   │   ├── Toast.tsx / ViewToggle.tsx
│   ├── api/cron/supabase-keepalive/route.ts   # Vercel Cron 保活接口
├── lib/
│   ├── supabase.ts               # Supabase client（环境变量缺失时导出 null）
│   └── utils.ts                  # cn()（clsx + tailwind-merge）
├── database/                     # schema.sql / seed.sql / storage.sql
├── keepalive/                    # 保活 sidecar（alpine + curl 脚本）
├── Dockerfile                    # 多阶段构建，standalone 输出
├── docker-compose.yml            # 应用 + supabase-keepalive 两个服务
├── vercel.json                   # Vercel Cron 定时配置
└── .env.local.example            # 环境变量示例
```
