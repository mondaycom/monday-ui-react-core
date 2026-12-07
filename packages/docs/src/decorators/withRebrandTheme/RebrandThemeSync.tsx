import { useEffect } from "react";
import { addons } from "@storybook/preview-api";
import { GLOBALS_UPDATED } from "@storybook/core-events";
import { applyRebrandThemeClasses } from "./applyRebrandThemeClasses";

type GlobalsPayload = { globals?: { rebrand?: string; theme?: string } };

function readPreviewGlobals() {
  const preview = (window as unknown as { __STORYBOOK_PREVIEW__?: any }).__STORYBOOK_PREVIEW__;
  return preview?.storyStoreValue?.userGlobals?.get?.() ?? {};
}

/**
 * Applies rebrand body classes for docs pages that never render a story decorator
 * (e.g. Foundations/Typography standalone MDX).
 *
 * Cannot use Storybook's useGlobals() here — preview hooks only work inside decorators/stories.
 */
const RebrandThemeSync = () => {
  // Sync immediately on render so MDX headings see rebrand tokens before paint settles.
  applyRebrandThemeClasses(readPreviewGlobals());

  useEffect(() => {
    const channel = addons.getChannel();
    const sync = (payload?: GlobalsPayload) => {
      applyRebrandThemeClasses(payload?.globals ?? readPreviewGlobals());
    };

    sync();
    channel.on(GLOBALS_UPDATED, sync);
    return () => {
      channel.off(GLOBALS_UPDATED, sync);
    };
  }, []);

  return null;
};

export default RebrandThemeSync;
