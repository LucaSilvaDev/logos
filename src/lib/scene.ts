/** A foto atrás de tudo. A escolha mora no aparelho e chega ao CSS por data-scene no <html>. */
export const SCENES = [
  { id: "mar",       name: "Mar" },
  { id: "vale",      name: "Vale" },
  { id: "jerusalem", name: "Jerusalém" },
  { id: "deserto",   name: "Deserto" },
] as const
export type SceneId = (typeof SCENES)[number]["id"]

const KEY = "selah-scene"
const EVENT = "selah-scene"

export function readScene(): SceneId {
  try {
    const saved = localStorage.getItem(KEY)
    return SCENES.find(s => s.id === saved)?.id ?? "mar"
  } catch { return "mar" }
}

export function saveScene(scene: SceneId) {
  document.documentElement.setAttribute("data-scene", scene)
  try { localStorage.setItem(KEY, scene) } catch { /* ignore */ }
  window.dispatchEvent(new Event(EVENT))
}

export function onSceneChange(notify: () => void) {
  window.addEventListener(EVENT, notify)
  return () => window.removeEventListener(EVENT, notify)
}
