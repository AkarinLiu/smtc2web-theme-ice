<script setup lang="ts">
/**
 * 单行文本：放得下就静止显示，溢出容器时自动向左滚动。
 *
 * 做法是渲染两份等宽文本、把轨道整体平移 -50% 循环，滚动天然无缝；
 * 滚动时长按文本宽度和 speed（px/s）换算，长短句速度一致。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    text: string;
    /** 滚动速度（像素 / 秒） */
    speed?: number;
  }>(),
  { speed: 45 },
);

const viewport = ref<HTMLElement | null>(null);
const copy = ref<HTMLElement | null>(null);
const overflowing = ref(false);
const duration = ref(0);

let ro: ResizeObserver | undefined;

function measure() {
  const vp = viewport.value;
  const el = copy.value;
  if (!vp || !el) return;
  // Range 只量文字本身，不含副本之间预留的间距
  const range = document.createRange();
  range.selectNodeContents(el);
  const natural = range.getBoundingClientRect().width;
  overflowing.value = natural > vp.clientWidth + 1;
  duration.value = overflowing.value
    ? Math.max(6, (natural + vp.clientWidth) / props.speed)
    : 0;
}

const trackStyle = computed(() => ({
  "--marquee-duration": `${duration.value.toFixed(2)}s`,
}));

onMounted(() => {
  measure();
  if (viewport.value && typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(measure);
    ro.observe(viewport.value);
  }
});

onBeforeUnmount(() => ro?.disconnect());

// 切歌 / 数据刷新时重新测量
watch(() => props.text, () => void nextTick(measure));
</script>

<template>
  <div class="marquee" :class="{ 'is-scrolling': overflowing }">
    <div ref="viewport" class="marquee-viewport">
      <span class="marquee-track" :style="trackStyle">
        <span ref="copy" class="marquee-copy">{{ text }}</span>
        <span v-if="overflowing" class="marquee-copy" aria-hidden="true">{{
          text
        }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  min-width: 0;
}

.marquee-viewport {
  overflow: hidden;
  white-space: nowrap;
  /* width:0 切断长文本向祖先传递的 max-content 固有宽度，
     否则会把外层 grid 撑宽、卡片被顶出视口；min-width 再撑回整行 */
  width: 0;
  min-width: 100%;
}

/* 滚动时两端淡出，静止时保持原样 */
.marquee.is-scrolling .marquee-viewport {
  mask-image: linear-gradient(
    90deg,
    transparent 0,
    #000 14px,
    #000 calc(100% - 14px),
    transparent 100%
  );
}

.marquee-track {
  display: inline-flex;
  will-change: transform;
}

.marquee.is-scrolling .marquee-track {
  animation: marquee-left var(--marquee-duration) linear infinite;
}

.marquee-copy {
  flex: 0 0 auto;
  white-space: nowrap;
  /* 两份文本之间留一段空隙，滚过去时像两条字幕衔接 */
  padding-right: 3.5em;
}

@keyframes marquee-left {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}
</style>
