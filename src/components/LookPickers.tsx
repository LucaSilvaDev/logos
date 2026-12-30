"use client"

import Image from "next/image"
import { useSyncExternalStore } from "react"
import { onSceneChange, readScene, saveScene, SCENES, type SceneId } from "@/lib/scene"
import { applySelahTheme, readSelahTheme, SELAH_THEME_EVENT, type SelahTheme } from "@/lib/theme"
import "./look-pickers.css"

const onThemeChange = (notify: () => void) => {
  window.addEventListener(SELAH_THEME_EVENT, notify)
  return () => window.removeEventListener(SELAH_THEME_EVENT, notify)
}

/** A cor da página do livro e das folhas de escrever. */
export function ThemePicker() {
  const theme = useSyncExternalStore<SelahTheme | null>(onThemeChange, readSelahTheme, () => null)
  return (
    <div className="seg" role="group" aria-label="Cor da página">
      {([["light", "Clara"], ["dark", "Escura"]] as const).map(([id, label]) => (
        <button key={id} type="button" aria-pressed={theme === id} onClick={() => applySelahTheme(id)}>{label}</button>
      ))}
    </div>
  )
}

export function ScenePicker() {
  const scene = useSyncExternalStore<SceneId | null>(onSceneChange, readScene, () => null)
  return (
    <div className="shots" role="group" aria-label="Foto de fundo">
      {SCENES.map(s => (
        <button key={s.id} type="button" className="shot" aria-pressed={scene === s.id} onClick={() => saveScene(s.id)}>
          <span className="shot-photo"><Image src={`/images/cenas/${s.id}-c.webp`} alt="" fill sizes="240px" className="object-cover" /></span>
          {s.name}
        </button>
      ))}
    </div>
  )
}
