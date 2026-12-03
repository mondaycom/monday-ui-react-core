import { ComponentVibeId } from "@vibe/shared";

/**
 * The × close button of every chip rendered under `root`, in DOM order (one entry per chip, so the
 * array index matches the chip's position). Chips without a close button (non-removable, the +N
 * counter) and chips hidden by overflow (inside an aria-hidden wrapper) map to null.
 */
export function getChipCloseButtons(root: HTMLElement | null): (HTMLElement | null)[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-vibe="${ComponentVibeId.CHIPS}"]`)).map(chip =>
    chip.closest('[aria-hidden="true"]') ? null : chip.querySelector<HTMLElement>(":scope > button")
  );
}

/**
 * The target at `index` (the chip that moved into the removed chip's place) or the nearest one after it,
 * falling back to the nearest one before it when the removed chip was the last removable one.
 */
export function getNearestTarget(targets: (HTMLElement | null)[], index: number): HTMLElement | null {
  for (let i = Math.max(index, 0); i < targets.length; i++) {
    if (targets[i]) return targets[i];
  }
  for (let i = Math.min(index, targets.length) - 1; i >= 0; i--) {
    if (targets[i]) return targets[i];
  }
  return null;
}

/** True when nothing inside the page holds focus, e.g. the focused element was just unmounted. */
export function isFocusLost(): boolean {
  const { activeElement } = document;
  return !activeElement || activeElement === document.body || !activeElement.isConnected;
}
