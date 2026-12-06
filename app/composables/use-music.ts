import { computed, reactive, type ComputedRef } from "vue";
import type { LyricLine, MusicTrack } from "~/types/api";

export type MusicStatus = "idle" | "loading" | "ready" | "error";

/**
 * RailPlayer 的播放状态（DESIGN §8.9）。
 * 状态与唯一的 Audio 对象放在模块级：各 layout 会各自挂载 AppShell，
 * 换布局时组件会重建，但播放不能断。只在客户端读写（load 由 onMounted 触发）。
 */
const state = reactive({
  status: "idle" as MusicStatus,
  tracks: [] as MusicTrack[],
  index: 0,
  playing: false,
  buffering: false,
  time: 0,
  duration: 0,
  volume: 0.7,
  muted: false,
  lyrics: [] as LyricLine[],
  panelOpen: false,
});

let audio: HTMLAudioElement | null = null;
let errorStreak = 0;
let lyricSeq = 0;
const VOLUME_KEY = "music:volume";
const MAX_ERROR_STREAK = 3;

function ensureAudio(): HTMLAudioElement {
  if (audio) return audio;
  const a = new Audio();
  a.preload = "none";
  a.volume = state.volume;
  a.addEventListener("timeupdate", () => (state.time = a.currentTime));
  a.addEventListener("durationchange", () => (state.duration = a.duration || 0));
  a.addEventListener("play", () => (state.playing = true));
  a.addEventListener("pause", () => (state.playing = false));
  a.addEventListener("waiting", () => (state.buffering = true));
  a.addEventListener("playing", () => {
    state.buffering = false;
    errorStreak = 0;
  });
  a.addEventListener("ended", () => next());
  // 单曲失效（版权、地址过期）时跳下一首；连续失败就停下，避免整张歌单空转
  a.addEventListener("error", () => {
    state.buffering = false;
    errorStreak++;
    if (errorStreak < MAX_ERROR_STREAK && state.tracks.length > 1) next();
    else state.playing = false;
  });
  audio = a;
  return a;
}

async function loadLyrics(id: string): Promise<void> {
  const seq = ++lyricSeq;
  state.lyrics = [];
  try {
    const lines = await $fetch<LyricLine[]>("/api/music/lyric", { query: { id } });
    if (seq === lyricSeq) state.lyrics = lines;
  } catch {
    // 歌词可有可无，失败时不显示
  }
}

function updateMediaSession(track: MusicTrack): void {
  if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: track.artist,
    artwork: track.cover ? [{ src: track.cover, sizes: "160x160" }] : [],
  });
  navigator.mediaSession.setActionHandler("play", () => void toggle());
  navigator.mediaSession.setActionHandler("pause", () => void toggle());
  navigator.mediaSession.setActionHandler("previoustrack", () => prev());
  navigator.mediaSession.setActionHandler("nexttrack", () => next());
}

/** 取歌单；重复调用无副作用。 */
async function load(): Promise<void> {
  if (state.status !== "idle") return;
  state.status = "loading";
  const saved = Number(localStorage.getItem(VOLUME_KEY));
  if (saved >= 0 && saved <= 1 && localStorage.getItem(VOLUME_KEY) !== null) state.volume = saved;
  try {
    const tracks = await $fetch<MusicTrack[]>("/api/music/playlist");
    if (!tracks.length) throw new Error("empty playlist");
    state.tracks = tracks;
    state.status = "ready";
  } catch {
    state.status = "error";
  }
}

function select(i: number, autoplay = true): void {
  const len = state.tracks.length;
  if (!len) return;
  state.index = ((i % len) + len) % len;
  const track = state.tracks[state.index];
  if (!track) return;
  const a = ensureAudio();
  a.src = track.url;
  state.time = 0;
  state.duration = 0;
  void loadLyrics(track.id);
  updateMediaSession(track);
  if (autoplay) {
    state.buffering = true;
    a.play().catch(() => {
      state.playing = false;
      state.buffering = false;
    });
  }
}

async function toggle(): Promise<void> {
  if (state.status !== "ready") return;
  const a = ensureAudio();
  if (!a.src) {
    select(state.index);
    return;
  }
  if (a.paused) await a.play().catch(() => (state.playing = false));
  else a.pause();
}

function next(): void {
  select(state.index + 1);
}

function prev(): void {
  // 播放超过 3 秒时「上一首」先回到本曲开头，和常见播放器一致
  if (audio && audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  select(state.index - 1);
}

function seek(seconds: number): void {
  if (!audio || !Number.isFinite(seconds)) return;
  audio.currentTime = seconds;
  state.time = seconds;
}

function setVolume(v: number): void {
  state.volume = Math.min(1, Math.max(0, v));
  state.muted = state.volume === 0;
  if (audio) {
    audio.volume = state.volume;
    audio.muted = state.muted;
  }
  try {
    localStorage.setItem(VOLUME_KEY, String(state.volume));
  } catch {
    // 隐私模式下不持久化
  }
}

function toggleMute(): void {
  state.muted = !state.muted;
  if (audio) audio.muted = state.muted;
}

export type UseMusic = {
  state: typeof state;
  current: ComputedRef<MusicTrack | null>;
  currentLyric: ComputedRef<string | null>;
  progress: ComputedRef<number>;
  load: () => Promise<void>;
  select: (i: number, autoplay?: boolean) => void;
  toggle: () => Promise<void>;
  next: () => void;
  prev: () => void;
  seek: (seconds: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
};

const current = computed(() => state.tracks[state.index] ?? null);
const currentLyric = computed(() => {
  let line: string | null = null;
  for (const l of state.lyrics) {
    if (l.t > state.time) break;
    line = l.text;
  }
  return line;
});
const progress = computed(() => (state.duration ? state.time / state.duration : 0));

export function useMusic(): UseMusic {
  return {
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
  };
}
