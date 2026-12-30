export type SelahTheme = "light" | "dark"

export const SELAH_THEME_EVENT = "selah-theme"

export function readSelahTheme(): SelahTheme {
  try {
    return localStorage.getItem("selah-theme") === "dark" ? "dark" : "light"
  } catch {
    return "light"
  }
}

export function applySelahTheme(theme: SelahTheme) {
  try {
    localStorage.setItem("selah-theme", theme)
  } catch { /* ignore */ }
  if (theme === "light") {
    document.documentElement.setAttribute("data-theme", "light")
  } else {
    document.documentElement.removeAttribute("data-theme")
  }
  window.dispatchEvent(new CustomEvent(SELAH_THEME_EVENT, { detail: theme }))
}
