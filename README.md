# iced · smtc2web 主题

一块会飘雪的冰。为 [smtc2web](https://github.com/Sunbase/smtc2web) 设计的播放信息浮层主题：

- **冰块质感**：半透明冰蓝卡片，结霜边缘、冰裂纹、缓慢扫过的冰川反光，底部悬挂一排随机冰棱；
- **漫天雪花**：40+ 片大小、节奏随机的雪花飘落，含前景虚化雪花制造景深；暂停时雪势放缓，无媒体时只余细雪；
- **封面冻在冰里**：封面上覆一层薄霜与玻璃高光，播放时卡片轻轻"呼吸"发光；
- **冰面进度条**：流动反光的进度条，游标是一片闪光的 ❄；
- 适配 OBS 浏览器源（背景透明）、`--smtc-font-family` 用户字体与窄屏布局，尊重 `prefers-reduced-motion`。

## 开发

```bash
bun install

# 独立预览（vite dev 内置了 /api/now 的演示数据，进度条会自己走）
bun run dev

# 接入真实 smtc2web 数据预览（需要本机运行 smtc2web，页面在 http://localhost:3030）
bun run smtc2web:dev
```

## 构建与发布

```bash
bun install
bun run build   # 产物在 dist/，根目录含 theme.toml
```

发布走 [smtc2web/theme-upload](https://github.com/smtc2web/theme-upload) 流水线（见 `.github/workflows/publish.yml`）：

1. 更新 `public/theme.toml` 的 `version`；
2. 打 tag 并推送，流水线会自动构建 `dist/`、打包并通过 OIDC 发布到 [主题商店](https://themes.smtc2web.org)，无需配置任何 secret：

```bash
git tag v0.1.0
git push origin v0.1.0
```

注意 tag（去掉 `v`）必须与 `theme.toml` 的 `version` 一致；`dist/` 仅保留 `.gitkeep` 占位，构建产物不入库。

## 数据来源

主题只读取 `GET /api/now` 返回的"正在播放"信息（封装在 `src/lib/smtc2web.ts`），
播放控制仍由 Windows 系统媒体控件（SMTC）完成。
