<script setup lang="ts">
/**
 * 飘雪层：随机雪花从顶部落下，带左右摇摆与漂移。
 *
 * - density: 数量倍率（0–1），媒体空闲时少下一些；
 * - calm:    放缓下落节奏（暂停 / 无媒体时更安静）。
 */
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    density?: number;
    calm?: boolean;
  }>(),
  { density: 1, calm: false },
);

const CHARS = ["❄", "❅", "❆", "✻", "❉", "•"];
const COUNT = 46;

interface Flake {
  id: number;
  near: boolean;
  char: string;
  style: Record<string, string>;
}

// 挂载时生成一批稳定的随机参数（位置、大小、节奏各不相同）。
const seeded = Array.from({ length: COUNT }, (_, i) => {
  const near = i % 6 === 0; // 一部分放大模糊，模拟贴近镜头的前景雪花
  return {
    id: i,
    near,
    char: CHARS[Math.floor(Math.random() * CHARS.length)],
    x: Math.random() * 100,
    size: near ? 14 + Math.random() * 8 : 4 + Math.random() * 8,
    fall: (near ? 7 : 11) + Math.random() * 9,
    sway: 2.2 + Math.random() * 3.6,
    drift: (Math.random() * 2 - 1) * (near ? 160 : 90),
    opacity: near ? 0.4 + Math.random() * 0.3 : 0.45 + Math.random() * 0.5,
    delay: -Math.random() * 24, // 负延迟让画面一出现就是漫天大雪
  };
});

const flakes = computed<Flake[]>(() => {
  const keep = Math.max(6, Math.round(COUNT * props.density));
  const slow = props.calm ? 2.1 : 1;
  return seeded.slice(0, keep).map((f) => ({
    id: f.id,
    near: f.near,
    char: f.char,
    style: {
      left: `${f.x.toFixed(2)}%`,
      "--fall": `${(f.fall * slow).toFixed(2)}s`,
      "--sway": `${(f.sway * slow).toFixed(2)}s`,
      "--delay": `${f.delay.toFixed(2)}s`,
      "--drift": `${f.drift.toFixed(0)}px`,
      "--size": `${f.size.toFixed(1)}px`,
      "--opacity": f.opacity.toFixed(2),
    },
  }));
});
</script>

<template>
  <div class="snowfall" aria-hidden="true">
    <span
      v-for="f in flakes"
      :key="f.id"
      class="flake"
      :class="{ 'is-near': f.near }"
      :style="f.style"
    >
      <span class="flake-body">{{ f.char }}</span>
    </span>
  </div>
</template>

<style scoped>
.snowfall {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.flake {
  position: absolute;
  top: 0;
  opacity: var(--opacity);
  will-change: transform;
  animation: ice-fall var(--fall) linear var(--delay) infinite;
}

.flake-body {
  display: inline-block;
  font-size: var(--size);
  line-height: 1;
  color: #ffffff;
  text-shadow: 0 0 6px rgba(150, 215, 255, 0.85);
  animation: ice-sway var(--sway) ease-in-out var(--delay) infinite alternate;
}

/* 前景雪花：更大、虚化、半透明，制造景深 */
.flake.is-near .flake-body {
  filter: blur(2.5px);
  color: rgba(255, 255, 255, 0.9);
}

@keyframes ice-fall {
  from {
    transform: translate3d(0, -8vh, 0);
  }
  to {
    transform: translate3d(var(--drift), 108vh, 0);
  }
}

@keyframes ice-sway {
  from {
    transform: translateX(-12px) rotate(-16deg);
  }
  to {
    transform: translateX(12px) rotate(16deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .snowfall {
    display: none;
  }
}
</style>
