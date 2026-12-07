export const REBRAND_CLASS = "rebrand-theme";

export const THEME_CLASSES: Record<string, string> = {
  Light: "light-app-theme",
  Dark: "dark-app-theme",
  Black: "black-app-theme"
};

/**
 * Mirrors the active theme onto <body> and toggles `rebrand-theme`.
 * Rebrand overrides are scoped to `body.<theme>-app-theme.rebrand-theme`, while the themes addon
 * puts the theme class on <html>.
 */
export function applyRebrandThemeClasses(globals: { rebrand?: string; theme?: string } = {}) {
  if (typeof document === "undefined") {
    return { rebrand: false, themeClass: THEME_CLASSES.Light };
  }

  const rebrand = globals.rebrand === "on";
  const themeClass = THEME_CLASSES[globals.theme ?? ""] ?? THEME_CLASSES.Light;

  const { classList } = document.body;
  Object.values(THEME_CLASSES).forEach(className => classList.toggle(className, rebrand && className === themeClass));
  classList.toggle(REBRAND_CLASS, rebrand);

  return { rebrand, themeClass };
}
