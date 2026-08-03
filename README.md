# MangaArchive

私人港台漫画数字档案馆。三种视图（书脊 / 封面墙 / 审计）切换浏览，追踪购入状态、阅读进度、物理状态及多仓位坐标。

## 功能

- **三种视图模式**
  - 书脊模式：高密度垂直排列，模拟真实书架
  - 封面墙：瀑布流展示，支持大/中/小尺寸切换
  - 审计模式：纯文字列表,按 标题 / 作者 / 卷数 / 成本 排序
- **版本管理**：单行本、完全版、新装版、文库版、爱藏版、大漫版
- **状态追踪**：购入状态（预订中 / 已到货 / 寻找中）、阅读状态、物理状态（拆封 / 书腰 / 首刷礼 / 黄斑等级 0–5）
- **物理坐标**：书柜 / 箱体 → 层 → 格 三维定位
- **批量导入**：粘贴文本批量录入 ISBN
- **Command Palette**：`Cmd / Ctrl + K` 检索作品、切换视图、快速录入
- **暗色模式**：完整支持，与亮色模式样式一致
- **乐观更新**：UI 即时响应，后台异步同步 Supabase；离线/未配置时降级到内置 Mock 数据

## 技术栈

- Next.js 14（App Router）+ TypeScript（strict）
- Tailwind CSS + 自定义 `paper-*` 色板（亮/暗模式，class 切换）
- Supabase（PostgreSQL + Auth + Storage）
- TanStack Virtual（虚拟滚动）
- Noto Sans TC（Google Fonts 加载，繁体中文）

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

## Docker 部署

```bash
# 1. 配置环境变量
cp .env.local.example .env.local

# 2. 构建并启动
docker compose build --no-cache
docker compose up -d
```

> ⚠️ **`NEXT_PUBLIC_*` 是构建时常量**：Dockerfile 在 builder 阶段读取 `ARG` 并烘焙进 client bundle。**修改 Supabase URL/Key 后必须 `--no-cache` 重建镜像**，仅改 container env 不会生效。

> `docker-compose.yml` 默认接入外部网络 `npm-network`（供 Nginx Proxy Manager 反向代理）。无 NPM 时，请删除 `networks` 段或改用自建网络，并自行映射端口。

## 环境变量

| 变量 | 说明 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 匿名密钥 |
| `IMAGE_TAG` | Docker 镜像标签（默认 `latest`） |

## 数据库

- `database/schema.sql`：表结构、RLS 策略、`updated_at` 触发器
- `database/seed.sql`：Demo 数据（`user_id IS NULL`，所有认证用户可读）
- `database/storage.sql`：`covers` 公开 bucket 及上传/读取/删除策略

所有表强制 RLS：认证用户只能读写 `user_id = auth.uid()` 的自有数据。
