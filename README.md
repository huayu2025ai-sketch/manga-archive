# MangaArchive

私人港台漫画数字档案馆。支持书脊/封面/审计三种视图，追踪购入、阅读、物理状态及多仓位坐标定位。

## 功能

- **三种视图模式**
  - 书脊模式：高密度垂直排列，模拟真实书架
  - 封面墙：瀑布流展示，支持大/中/小尺寸切换
  - 审计模式：纯文字列表，支持按标题/作者/卷数/成本排序
- **版本管理**：单行本、完全版、新装版、文库版、爱藏版、大漫版
- **状态追踪**：购入状态（预订中/已到货/寻找中）、阅读状态、物理状态（拆封/书腰/首刷礼/黄斑等级）
- **物理坐标**：书柜/箱体 → 层 → 格 三维定位
- **批量导入**：支持文本批量粘贴 ISBN 录入
- **Command Palette**：Cmd+K 快捷键操作
- **乐观更新**：UI 即时响应，后台异步同步 Supabase

## 技术栈

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + 自定义 `paper-*` 色板
- Supabase (PostgreSQL + Auth + Storage)
- TanStack Virtual

## 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local 填入 Supabase 配置

# 3. 初始化数据库（Supabase SQL Editor 依次执行）
# database/schema.sql → database/seed.sql → database/storage.sql

# 4. 启动开发服务器
npm run dev
# 访问 http://localhost:3000
```

## Docker 部署

要求：已创建 Docker 网络 `npm-network`（供 Nginx Proxy Manager 使用）

```bash
# 1. 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local

# 2. 启动
./run.sh docker-start

# 3. 在 Nginx Proxy Manager 中添加反向代理，指向 manga-archive:3000
```

或手动操作：

```bash
docker compose build --no-cache
docker compose up -d
```

停止：

```bash
./run.sh docker-stop
```

## 环境变量

| 变量 | 说明 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 匿名密钥 |
| `IMAGE_TAG` | Docker 镜像标签（默认 `latest`） |

## 数据库

- `database/schema.sql`：表结构、RLS 策略、触发器
- `database/seed.sql`：Demo 数据（`user_id IS NULL`，所有认证用户可见）
- `database/storage.sql`：`covers` 存储桶策略

## 项目命令

```bash
npm run dev     # 开发服务器
npm run build   # 生产构建
npm run lint    # ESLint
```
