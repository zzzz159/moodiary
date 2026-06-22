# 莓莓心晴 🍓

一款手机优先、桌面端同样舒适的可爱心情日记。使用 Next.js、Supabase 与 Framer Motion 构建，可部署到 Vercel。

## 功能

- 今日心情快速记录与完整日记编辑
- 心情、标签、天气、能量与睡眠记录
- 日记搜索和心情筛选
- 心晴日历与单日回顾
- 7 天趋势、心情分布和温柔洞察
- Supabase 匿名账户、云端同步与行级数据隔离
- 本地离线存储、数据导出、PWA 安装体验
- 手机、平板和桌面响应式布局

## 本地运行

```bash
pnpm install
pnpm dev
```

复制 `.env.example` 为 `.env.local`，填入 Supabase URL 和匿名公钥即可启用云端同步。未配置时应用会自动使用浏览器本地存储。

## Supabase

1. 在 Supabase 创建项目并开启 Anonymous Sign-ins。
2. 在 SQL Editor 运行 `supabase/migrations/20260622000000_create_mood_entries.sql`。
3. 将 Project URL 与 anon key 配置到环境变量。

## 部署

将仓库导入 Vercel，添加上述两个环境变量后部署即可。

