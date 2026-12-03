import { useCallback, useState } from "react";
import { type BaseItemData } from "@vibe/base-list";

/**
 * Builds the live-region message announced when a selected chip is removed (WCAG 4.1.3).
 * Returns an empty message while disabled, so no live region is rendered for consumers who
 * have not opted in.
 */
function useChipRemovalAnnouncement<Item extends BaseItemData<Record<string, unknown>>>(enabled?: boolean) {
  // `nonce` flips a trailing non-breaking space on repeated identical messages. Removing the same
  // label twice in a row would otherwise leave the live region's text unchanged, and screen readers
  // only announce on change. NBSP is padding, not announced content.
  const [announcement, setAnnouncement] = useState<{ text: string; nonce: number }>({ text: "", nonce: 0 });

  const announceRemoval = useCallback(
    (option: Item) => {
      if (!enabled) return;
      const label = option?.label || String(option?.value ?? "");
      if (!label) return;
      setAnnouncement(prev => ({ text: `${label} removed`, nonce: prev.nonce + 1 }));
    },
    [enabled]
  );

  const message = announcement.text ? `${announcement.text}${announcement.nonce % 2 ? "\u00a0" : ""}` : "";

  return { announceRemoval, chipRemovalAnnouncement: message };
}

export default useChipRemovalAnnouncement;
