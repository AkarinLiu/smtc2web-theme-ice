import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

/**
 * 仅在 `vite dev` 下提供演示用的 `GET /api/now`。
 *
 * 用 `bun run dev` 可以脱离 smtc2web 独立预览主题效果；
 * 用 `bun run smtc2web:dev` 时页面从 smtc2web-dev 的 3030 端口加载，
 * `/api/now` 由它直接响应，真实数据不会被这份 mock 覆盖。
 */
function mockNow(): Plugin {
  const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#bfe8ff"/><stop offset="1" stop-color="#1f5f9e"/>
    </linearGradient></defs>
    <rect width="300" height="300" fill="url(#g)"/>
    <text x="150" y="196" font-size="128" text-anchor="middle" fill="rgba(255,255,255,0.85)">&#10052;</text>
  </svg>`

  // 每 8 秒轮换一首演示曲目，第二首标题故意超长，用来预览文字溢出滚动
  const tracks = [
    { title: 'Snowfall on Ice Lake', artist: 'Iced Ensemble', album: 'Frost Bureau' },
    {
      title: '冬光大提琴前奏曲 No.2 in C minor · "极光冻结港湾"现场录音 (2026 数字重制版)',
      artist: 'Akarin Liu & the Frostlight Orchestra',
      album: 'Polar Notebook 北极星手记',
    },
  ]

  return {
    name: 'smtc2web-mock-now',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/now', (_req, res) => {
        const track = tracks[Math.floor(Date.now() / 8000) % tracks.length]
        const pos = (Date.now() / 1000) % 240 // 4 分钟循环，进度条会动
        const mm = Math.floor(pos / 60)
        const ss = String(Math.floor(pos % 60)).padStart(2, '0')
        res.setHeader('content-type', 'application/json')
        res.end(
          JSON.stringify({
            ...track,
            album_art: `data:image/svg+xml;utf8,${encodeURIComponent(cover)}`,
            position: `${mm}:${ss}`,
            duration: '4:00',
            pct: (pos / 240) * 100,
            is_playing: true,
            last_update: Math.floor(Date.now() / 1000),
            font_family: '',
          }),
        )
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // 相对路径引用资源：主题包可能被 smtc2web 挂在任意路径下加载
  base: "./",
  plugins: [vue(), mockNow()],
})
