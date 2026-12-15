<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";
import MarqueeText from "./components/MarqueeText.vue";
import Snowfall from "./components/Snowfall.vue";
import {
  PLACEHOLDER,
  applyFontFamily,
  watchNow,
  type NowPlaying,
} from "./lib/smtc2web";

const now = ref<NowPlaying | null>(null);

// watchNow 会在数据变化时回调，播放中约 200ms 一次。
const stop = watchNow((data) => {
  now.value = data;
  if (data) applyFontFamily(data.font_family);
});

onUnmounted(stop);

const hasMedia = computed(() => now.value !== null);
const playing = computed(() => now.value?.is_playing === true);

const pct = computed(() => {
  const v = now.value?.pct;
  if (typeof v !== "number" || Number.isNaN(v)) return 0;
  return Math.min(100, Math.max(0, v));
});

const statusText = computed(() => {
  if (now.value === null) return "等待播放";
  return playing.value ? "正在播放" : "已暂停";
});

/** 艺人与专辑合成一行，交给跑马灯处理溢出滚动 */
const artistLine = computed(() => {
  const n = now.value;
  if (!n) return PLACEHOLDER;
  const parts = [n.artist, n.album].filter(Boolean);
  return parts.length ? parts.join(" · ") : PLACEHOLDER;
});

/**
 * 卡片底部的冰棱剪影：用固定种子的伪随机生成锯齿路径，
 * 每次加载形状一致，不会随数据刷新跳动。
 */
function buildIcicles(width = 600, base = 7, maxDrop = 20): string {
  let seed = 20261215;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let d = `M0 0 H${width} V${base}`;
  let x = width;
  while (x > 0.5) {
    const w = 12 + rnd() * 26;
    const drop = 4 + rnd() * maxDrop;
    const tip = Math.max(0, x - w / 2).toFixed(1);
    const end = Math.max(0, x - w).toFixed(1);
    d += ` L${tip} ${(base + drop).toFixed(1)} L${end} ${base}`;
    x = Number(end);
  }
  return `${d} L0 0 Z`;
}

const iciclePath = buildIcicles();
</script>

<template>
  <div class="stage" :class="{ 'is-playing': playing, 'is-idle': !hasMedia }">
    <Snowfall :density="hasMedia ? 1 : 0.5" :calm="!playing" />

    <main class="ice-card">
      <!-- 装饰层：积雪、光泽扫过、冰裂纹 -->
      <div class="snow-cap" aria-hidden="true"></div>
      <div class="sheen" aria-hidden="true"></div>
      <svg
        class="cracks"
        viewBox="0 0 560 170"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M36 0 L46 30 L28 52 L38 86" />
        <path d="M46 30 L70 44" />
        <path d="M520 14 L505 42 L521 68 L508 92" />
        <path d="M128 170 L138 142 L122 120" />
        <path d="M545 150 L528 130 L538 106" />
      </svg>

      <div class="cover">
        <img v-if="now?.album_art" :src="now.album_art" alt="专辑封面" />
        <div v-else class="cover-fallback">{{ now ? "♪" : "❄" }}</div>
        <div class="cover-frost" aria-hidden="true"></div>
      </div>

      <section class="info">
        <p class="status">
          <span class="status-dot" />
          {{ statusText }}
        </p>
        <h1 class="title"><MarqueeText :text="now?.title || '等待播放'" /></h1>
        <p class="artist"><MarqueeText :text="artistLine" :speed="52" /></p>

        <div class="progress">
          <span class="time">{{ now?.position || "0:00" }}</span>
          <div class="track">
            <div class="bar" :style="{ width: `${pct}%` }" />
            <span class="marker" :style="{ left: `${pct}%` }">❄</span>
          </div>
          <span class="time">{{ now?.duration || "0:00" }}</span>
        </div>
      </section>

      <!-- 底部悬挂的冰棱 -->
      <svg
        class="icicles"
        viewBox="0 0 600 30"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="icicle-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffffff" stop-opacity="0.95" />
            <stop offset="0.45" stop-color="#d8efff" stop-opacity="0.7" />
            <stop offset="1" stop-color="#8ecbff" stop-opacity="0.3" />
          </linearGradient>
        </defs>
        <path :d="iciclePath" fill="url(#icicle-grad)" />
      </svg>
    </main>
  </div>
</template>
