"use client"

import { useEffect } from "react"
import { Capacitor } from "@capacitor/core"

/** Não faz nada no navegador. No app de iOS, deixa a barra de status clara sobre a foto e esconde a abertura. */
export function NativeBoot() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    void (async () => {
      try {
        const { StatusBar, Style } = await import("@capacitor/status-bar")
        await StatusBar.setStyle({ style: Style.Dark }) // no Capacitor, Dark é texto claro
      } catch { /* plugin ausente */ }
      try {
        const { SplashScreen } = await import("@capacitor/splash-screen")
        await SplashScreen.hide()
      } catch { /* plugin ausente */ }
    })()
  }, [])
  return null
}
