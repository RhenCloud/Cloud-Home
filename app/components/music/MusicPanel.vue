<script setup lang="ts">
import { onMounted } from "vue";
import { useMusic } from "~/composables/use-music";
import { formatElapsed } from "~/utils/format";

// 完整播放面板：桌面端从 rail 向右弹出，手机端直接放在「更多」面板底部（DESIGN §8.9）
withDefaults(defineProps<{ floating?: boolean }>(), { floating: false });
defineEmits<{ close: [] }>();

const {
  state,
  current,
  currentLyric,
  progress,
  load,
  select,
  toggle,
  next,
  prev,
  seek,
  setVolume,
  toggleMute,
} = useMusic();

onMounted(() => void load());

const onSeek = (e: Event): void => seek(Number((e.target as HTMLInputElement).value));
const onVolume = (e: Event): void => setVolume(Number((e.target as HTMLInputElement).value));
</script>

<template>
  <section
    class="music-panel"
    :class="{ 'music-panel--floating': floating }"
    :role="floating ? 'dialog' : undefined"
    aria-label="音乐播放器"
  >
    <div v-if="state.status === 'error'" class="empty">
      <Icon name="lucide:music-2" class="icon" aria-hidden="true" />
      歌单加载失败，稍后再试
    </div>
    <div v-else-if="state.status !== 'ready' || !current" class="mp-head" aria-busy="true">
      <span class="skeleton mp-cover" />
      <div class="sk-row">
        <span class="skeleton" style="width: 70%" />
        <span class="skeleton" style="width: 45%" />
      </div>
    </div>

    <template v-else>
      <div class="mp-head">
        <img
          v-if="current.cover"
          class="mp-cover"
          :src="current.cover"
          alt=""
          width="64"
          height="64"
        />
        <span v-else class="mp-cover mp-cover--ph"><Icon name="lucide:music-2" /></span>
        <div class="min-w-0">
          <div class="mp-title ellipsis">{{ current.title }}</div>
          <div class="mp-artist ellipsis">{{ current.artist }}</div>
          <div class="mp-lyric ellipsis">{{ currentLyric ?? " " }}</div>
        </div>
        <button
          v-if="floating"
          type="button"
          class="btn btn--ghost btn--icon mp-close"
          aria-label="收起播放器"
          @click="$emit('close')"
        >
          <Icon name="lucide:x" />
        </button>
      </div>

      <div class="mp-progress">
        <input
          type="range"
          class="mp-range"
          min="0"
          :max="state.duration || 0"
          step="0.1"
          :value="state.time"
          :style="{ '--p': `${progress * 100}%` }"
          :disabled="!state.duration"
          aria-label="播放进度"
          :aria-valuetext="`${formatElapsed(state.time)} / ${formatElapsed(state.duration)}`"
          @input="onSeek"
        />
        <div class="mp-times mono-num">
          <span>{{ formatElapsed(state.time) }}</span>
          <span>{{ formatElapsed(state.duration) }}</span>
        </div>
      </div>

      <div class="mp-controls">
        <button type="button" class="btn btn--ghost btn--icon" aria-label="上一首" @click="prev">
          <Icon name="lucide:skip-back" />
        </button>
        <button
          type="button"
          class="mp-play"
          :aria-label="state.playing ? '暂停' : '播放'"
          @click="toggle"
        >
          <Icon
            :name="
              state.buffering && state.playing
                ? 'lucide:loader-circle'
                : state.playing
                  ? 'lucide:pause'
                  : 'lucide:play'
            "
            :class="{ spin: state.buffering && state.playing }"
          />
        </button>
        <button type="button" class="btn btn--ghost btn--icon" aria-label="下一首" @click="next">
          <Icon name="lucide:skip-forward" />
        </button>
        <span class="mp-volume">
          <button
            type="button"
            class="btn btn--ghost btn--icon"
            :aria-label="state.muted ? '取消静音' : '静音'"
            @click="toggleMute"
          >
            <Icon
              :name="state.muted || state.volume === 0 ? 'lucide:volume-x' : 'lucide:volume-2'"
            />
          </button>
          <input
            type="range"
            class="mp-range"
            min="0"
            max="1"
            step="0.01"
            :value="state.muted ? 0 : state.volume"
            :style="{ '--p': `${(state.muted ? 0 : state.volume) * 100}%` }"
            aria-label="音量"
            @input="onVolume"
          />
        </span>
      </div>

      <ol class="mp-list" aria-label="播放列表">
        <li v-for="(t, i) in state.tracks" :key="t.id">
          <button
            type="button"
            :aria-current="i === state.index ? 'true' : undefined"
            @click="select(i)"
          >
            <span class="mono-num n">{{ String(i + 1).padStart(2, "0") }}</span>
            <span class="ellipsis">{{ t.title }}</span>
            <span class="ellipsis by">{{ t.artist }}</span>
          </button>
        </li>
      </ol>
    </template>
  </section>
</template>
