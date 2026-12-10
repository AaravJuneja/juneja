export const themeStorageKey = "site-theme";
export const themeColors = {
  dark: { standard: "#0a0710", portrait: "#0d0906" },
  light: { standard: "#eeedf0", portrait: "#f3eade" },
};

export function applySiteTheme(target: Document, light: boolean, claimed: boolean) {
  target.documentElement.toggleAttribute("data-light", light);
  target.documentElement.toggleAttribute("data-portrait", claimed);
  const colors = light ? themeColors.light : themeColors.dark;
  target.querySelector('meta[name="theme-color"]')?.setAttribute("content", claimed ? colors.portrait : colors.standard);
  const toggle = target.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  if (toggle) {
    toggle.dataset.light = String(light);
    toggle.hidden = false;
  }
}

export function initSiteTheme() {
  const root = document.documentElement;
  const portrait = () => root.hasAttribute("data-portrait");
  const apply = (target = document) => applySiteTheme(target, root.hasAttribute("data-light"), portrait());

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("[data-theme-toggle]")) return;
    const light = !root.hasAttribute("data-light");
    applySiteTheme(document, light, portrait());
    try { localStorage.setItem(themeStorageKey, light ? "light" : "dark"); } catch {}
  });
  window.addEventListener("storage", (event) => {
    if ((event.key === themeStorageKey || event.key === null) && event.storageArea === localStorage) {
      applySiteTheme(document, event.newValue === "light", portrait());
    }
  });
  window.addEventListener("portrait:claimed", () => apply());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      try { applySiteTheme(document, localStorage.getItem(themeStorageKey) === "light", portrait()); } catch {}
    }
  });
  document.addEventListener("astro:before-swap", (event) => apply(event.newDocument));
  apply();
}
