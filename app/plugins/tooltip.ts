import type { Directive } from "vue";
import { defineNuxtPlugin } from "#app";

/**
 * 全站自定义 tooltip：`v-tip="'文字'"` 或 `v-tip="{ text, placement }"`，替代浏览器原生 title。
 * - 全局只有一个浮层元素，悬停 / 键盘聚焦时出现，离开、滚动、按 Esc 隐藏
 * - 首次出现前有 300ms 延迟；已经显示时移到相邻元素上立即切换（图表里扫过去不闪）
 * - 只是视觉提示：图标按钮仍需 aria-label，图表的数据另有 aria 描述
 */
export type TipPlacement = "top" | "bottom" | "right";
export type TipValue = string | null | undefined | { text: string; placement?: TipPlacement };

type TipState = { text: string; placement: TipPlacement };

const OFFSET = 8;
const MARGIN = 8;
const SHOW_DELAY = 300;
const states = new WeakMap<HTMLElement, TipState>();

let tipEl: HTMLDivElement | null = null;
let current: HTMLElement | null = null;
let showTimer: ReturnType<typeof setTimeout> | undefined;
let hideTimer: ReturnType<typeof setTimeout> | undefined;

function normalize(v: TipValue): TipState | null {
  if (!v) return null;
  if (typeof v === "string") return { text: v, placement: "top" };
  return v.text ? { text: v.text, placement: v.placement ?? "top" } : null;
}

function ensureEl(): HTMLDivElement {
  if (tipEl) return tipEl;
  tipEl = document.createElement("div");
  tipEl.className = "tip";
  tipEl.setAttribute("role", "tooltip");
  tipEl.setAttribute("aria-hidden", "true");
  document.body.appendChild(tipEl);
  return tipEl;
}

function place(target: HTMLElement, state: TipState): void {
  const el = ensureEl();
  el.textContent = state.text;
  el.dataset.show = "";
  const r = target.getBoundingClientRect();
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  let placement = state.placement;
  if (placement === "right" && r.right + w + OFFSET > innerWidth - MARGIN) placement = "top";
  if (placement === "top" && r.top - h - OFFSET < MARGIN) placement = "bottom";
  if (placement === "bottom" && r.bottom + h + OFFSET > innerHeight - MARGIN) placement = "top";
  let top: number;
  let left: number;
  if (placement === "right") {
    top = r.top + r.height / 2 - h / 2;
    left = r.right + OFFSET;
  } else {
    top = placement === "top" ? r.top - h - OFFSET : r.bottom + OFFSET;
    left = Math.min(Math.max(MARGIN, r.left + r.width / 2 - w / 2), innerWidth - w - MARGIN);
  }
  el.dataset.placement = placement;
  el.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
}

function show(target: HTMLElement): void {
  const state = states.get(target);
  if (!state) return;
  clearTimeout(hideTimer);
  clearTimeout(showTimer);
  const visible = tipEl?.dataset.show !== undefined;
  current = target;
  if (visible) {
    place(target, state);
  } else {
    showTimer = setTimeout(() => current === target && place(target, state), SHOW_DELAY);
  }
}

function hide(target?: HTMLElement): void {
  if (target && target !== current) return;
  clearTimeout(showTimer);
  current = null;
  // 稍等一下再收起：鼠标在相邻格子间移动时不会先消失再出现
  hideTimer = setTimeout(() => {
    if (!current) tipEl?.removeAttribute("data-show");
  }, 80);
}

function onKey(e: KeyboardEvent): void {
  if (e.key === "Escape") hide();
}

const handlers = new WeakMap<HTMLElement, { enter: () => void; leave: () => void }>();

const vTip: Directive<HTMLElement, TipValue> = {
  getSSRProps: () => ({}),
  mounted(el, { value }) {
    const state = normalize(value);
    if (state) states.set(el, state);
    const enter = (): void => show(el);
    const leave = (): void => hide(el);
    handlers.set(el, { enter, leave });
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focus", enter);
    el.addEventListener("blur", leave);
    el.addEventListener("pointerdown", leave);
  },
  updated(el, { value }) {
    const state = normalize(value);
    if (state) states.set(el, state);
    else states.delete(el);
    if (current === el) {
      if (state) place(el, state);
      else hide(el);
    }
  },
  beforeUnmount(el) {
    const h = handlers.get(el);
    if (h) {
      el.removeEventListener("pointerenter", h.enter);
      el.removeEventListener("pointerleave", h.leave);
      el.removeEventListener("focus", h.enter);
      el.removeEventListener("blur", h.leave);
      el.removeEventListener("pointerdown", h.leave);
    }
    if (current === el) hide(el);
    states.delete(el);
  },
};

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive("tip", vTip);
  if (import.meta.client) {
    addEventListener("scroll", () => hide(), { passive: true, capture: true });
    addEventListener("keydown", onKey);
    nuxtApp.hook("page:start", () => hide());
  }
});

declare module "vue" {
  interface ComponentCustomProperties {
    vTip: typeof vTip;
  }
}
