import type { FocusEvent } from "react";

export function keepPublicFocusVisible(event: FocusEvent<HTMLDivElement>) {
  const target = event.target;
  if (!(target instanceof HTMLElement) || target.closest("dialog, .public-mobile-cta")) return;
  const reveal = () => {
    if (document.activeElement !== target) return;
    for (let parent = target.parentElement; parent; parent = parent.parentElement) {
      const overflow = getComputedStyle(parent).overflowY;
      if (!/auto|scroll/.test(overflow) || parent.scrollHeight <= parent.clientHeight) continue;
      const bounds = parent.getBoundingClientRect();
      const child = target.getBoundingClientRect();
      if (child.top < bounds.top) parent.scrollTop += child.top - bounds.top;
      else if (child.bottom > bounds.bottom) parent.scrollTop += child.bottom - bounds.bottom;
    }
    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const headerElement = target.closest("[data-site-publico]")?.querySelector("header");
    const header = target.closest("header")
      ? 0
      : Math.max(0, headerElement?.getBoundingClientRect().bottom ?? 0) + 8;
    const bar = document.querySelector<HTMLElement>(".public-mobile-cta");
    const barRect = bar?.getBoundingClientRect();
    const bottom =
      bar && getComputedStyle(bar).position === "fixed" && barRect?.width && barRect.top > 0
        ? barRect.top
        : window.innerHeight;
    const delta =
      rect.top < header
        ? rect.top - header
        : rect.height > bottom - header
          ? 0
          : rect.bottom > bottom
            ? rect.bottom - bottom + 8
            : 0;
    if (delta) window.scrollBy({ top: delta, behavior: "instant" });
  };
  reveal();
  window.requestAnimationFrame(reveal);
}
