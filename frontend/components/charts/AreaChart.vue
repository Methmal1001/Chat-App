<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * Single-series area/line chart with a hover crosshair + tooltip.
 * One series → no legend; the card title names it.
 */
const props = withDefaults(defineProps<{
  values: number[]
  labels: string[]
  format?: (v: number) => string
  height?: number
  color?: string
}>(), { height: 180, color: '#6C4DFF', format: (v: number) => v.toLocaleString() })

const W = 600
const PAD = { t: 12, r: 14, b: 24, l: 44 }
const hover = ref<number | null>(null)
const gid = `ac-${Math.random().toString(36).slice(2, 8)}`

const max = computed(() => {
  const m = Math.max(...props.values)
  const step = 10 ** Math.floor(Math.log10(m || 1))
  return Math.ceil(m / step) * step
})
const min = 0
const x = (i: number) => PAD.l + (i / Math.max(1, props.values.length - 1)) * (W - PAD.l - PAD.r)
const y = (v: number) => PAD.t + (1 - (v - min) / (max.value - min)) * (props.height - PAD.t - PAD.b)

const line = computed(() => props.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(''))
const area = computed(() => `${line.value}L${x(props.values.length - 1)},${y(0)}L${x(0)},${y(0)}Z`)
const ticks = computed(() => [0, 0.5, 1].map(f => max.value * f))

function onMove(e: PointerEvent) {
  const el = e.currentTarget as SVGElement
  const rect = el.getBoundingClientRect()
  const px = ((e.clientX - rect.left) / rect.width) * W
  const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (props.values.length - 1))
  hover.value = Math.max(0, Math.min(props.values.length - 1, i))
}
</script>

<template>
  <div class="relative">
    <svg
      :viewBox="`0 0 ${W} ${height}`"
      class="w-full touch-none select-none"
      :style="{ height: `${height}px` }"
      preserveAspectRatio="none"
      role="img"
      :aria-label="`Trend chart, latest value ${format(values[values.length - 1] ?? 0)}`"
      @pointermove="onMove"
      @pointerleave="hover = null"
    >
      <defs>
        <linearGradient :id="gid" x1="0" y1="0" x2="0" y2="1">
          <stop :stop-color="color" stop-opacity=".22" />
          <stop offset="1" :stop-color="color" stop-opacity="0" />
        </linearGradient>
      </defs>
      <line v-for="t in ticks" :key="t" :x1="PAD.l" :x2="W - PAD.r" :y1="y(t)" :y2="y(t)" class="stroke-ink-200 dark:stroke-white/[.07]" stroke-dasharray="3 4" vector-effect="non-scaling-stroke" />
      <path :d="area" :fill="`url(#${gid})`" />
      <path :d="line" :stroke="color" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
      <g v-if="hover !== null">
        <line :x1="x(hover)" :x2="x(hover)" :y1="PAD.t" :y2="y(0)" class="stroke-ink-300 dark:stroke-white/20" vector-effect="non-scaling-stroke" />
      </g>
    </svg>
    <!-- axis labels in HTML so they stay crisp when the SVG stretches -->
    <span
      v-for="t in ticks"
      :key="`y${t}`"
      class="pointer-events-none absolute -translate-y-1/2 text-right text-[10px] tabular-nums text-ink-400"
      :style="{ top: `${y(t)}px`, left: 0, width: `calc(${(PAD.l / W) * 100}% - 4px)` }"
    >{{ format(t) }}</span>
    <span
      v-for="(l, i) in labels"
      v-show="labels.length <= 8 || i % 3 === 0 || i === labels.length - 1"
      :key="`x${l}${i}`"
      class="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap text-[10px] text-ink-400"
      :style="{ left: `${(x(i) / W) * 100}%`, top: `${height - PAD.b + 8}px` }"
    >{{ l }}</span>
    <!-- marker + tooltip in HTML so they don't stretch with the SVG -->
    <template v-if="hover !== null">
      <span
        class="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow dark:border-ink-900"
        :style="{ left: `${(x(hover) / W) * 100}%`, top: `${y(values[hover]!)}px`, background: color }"
      />
      <div
        class="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-ink-900 px-2.5 py-1.5 text-xs text-white shadow-lift dark:bg-white dark:text-ink-900"
        :style="{ left: `${Math.min(88, Math.max(12, (x(hover) / W) * 100))}%`, top: `${y(values[hover]!) - 10}px` }"
      >
        <span class="opacity-70">{{ labels[hover] }}</span>
        <span class="ml-1.5 font-bold">{{ format(values[hover]!) }}</span>
      </div>
    </template>
  </div>
</template>
