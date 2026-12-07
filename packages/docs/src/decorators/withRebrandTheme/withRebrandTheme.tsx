import React from "react";
import { type Decorator } from "@storybook/react";
import { applyRebrandThemeClasses } from "./applyRebrandThemeClasses";

/**
 * The rebrand overrides are scoped to `body.<theme>-app-theme.rebrand-theme`, while the themes addon puts the
 * theme class on <html>. This mirrors the active theme class onto <body> and toggles `rebrand-theme` there.
 *
 * The classes are applied while rendering, not in an effect: components that read computed colours on mount
 * (e.g. Button's on-primary text colour) must already see the rebrand tokens. The story is keyed by the
 * selection so those components mount again when the toolbar changes.
 *
 * Standalone MDX docs (no Canvas) also need this — see RebrandThemeSync in the docs container.
 */
const withRebrandTheme: Decorator = (Story, { globals }) => {
  const { rebrand, themeClass } = applyRebrandThemeClasses(globals);

  return <Story key={`${rebrand ? "rebrand" : "stock"}-${themeClass}`} />;
};

export default withRebrandTheme;
