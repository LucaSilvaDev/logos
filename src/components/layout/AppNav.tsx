"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { Moon, Sun, User } from "lucide-react"
import Link from "next/link"
import { SelahSableDock } from "@/components/layout/SelahSableDock"
import { LiquidDock } from "@/components/layout/liquid-dock/LiquidDock"
import { MORE_GEOM, geomForCount } from "@/components/layout/liquid-dock/engine"
import { DockIcons, MORE_ACCENT } from "@/components/layout/liquid-dock/icons"
import { moreNavGroups, isNavActive } from "@/lib/nav"

const PAGE_TITLES: Record<string, string> = {
  "/dashboard":   "Início",
  "/biblia":      "Ler",
  "/plano":       "Plano",
  "/devocional":  "Devoção",
  "/estudo":      "Estudar",
  "/oracoes":     "Orações",
  "/historia":    "História",
  "/escatologia": "Escatologia",
  "/biblioteca":  "Biblioteca",
  "/perfil":      "Perfil",
  "/memorizar":   "Memorizar",
  "/progresso":   "Progresso",
  "/busca":       "Busca",
}

const MORE_ICON: Record<string, keyof typeof DockIcons> = {
  "/plano": "plano",
  "/oracoes": "oracoes",
  "/memorizar": "memorizar",
  "/progresso": "progresso",
  "/busca": "busca",
  "/historia": "historia",
  "/escatologia": "escatologia",
  "/biblioteca": "biblioteca",
  "/perfil": "perfil",
}

function currentTitle(pathname: string) {
  for (const [prefix, title] of Object.entries(PAGE_TITLES)) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) return title
  }
  return "Selah"
}

interface AppNavProps {
  userName?: string | null
  userImage?: string | null
  theme: "dark" | "light"
  moreOpen: boolean
  onToggleMore: () => void
  onCloseMore: () => void
  onToggleTheme: () => void
}

export function AppNav({
  userName, userImage, theme, moreOpen, onToggleMore, onCloseMore, onToggleTheme,
}: AppNavProps) {
  const pathname = usePathname()
  const title = currentTitle(pathname)
  const panelRef = useRef<HTMLDivElement>(null)
  const dockRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    onCloseMore()
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!moreOpen) return
    function onPointer(e: MouseEvent) {
      const t = e.target as Node
      if (panelRef.current?.contains(t) || dockRef.current?.contains(t)) return
      onCloseMore()
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCloseMore()
    }
    document.addEventListener("mousedown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [moreOpen, onCloseMore])

  return (
    <>
      <header className="app-float-nav" data-dock-frame>
        <div className="app-ios-top">
        <Link href="/dashboard" className="app-wordmark shrink-0" onClick={onCloseMore}>
          Selah
        </Link>

        <div ref={dockRef} className="selah-liquid-wrap">
          <SelahSableDock
            moreOpen={moreOpen}
            onToggleMore={onToggleMore}
            onCloseMore={onCloseMore}
          />
        </div>

        <div className="app-nav-end">
          <button
            type="button"
            onClick={onToggleTheme}
            className="app-nav-icon"
            aria-label={theme === "dark" ? "Tema claro" : "Tema escuro"}
            title={theme === "dark" ? "Tema claro" : "Tema escuro"}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <Link href="/perfil" title="Perfil" className="app-nav-icon" onClick={onCloseMore}>
            {userImage ? (
              <img src={userImage} alt="" className="w-6 h-6 rounded-full" />
            ) : (
              <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                <User className="w-3 h-3 opacity-70" />
              </span>
            )}
            <span className="hidden md:block text-[14px] opacity-80 max-w-[9rem] truncate">{userName}</span>
          </Link>
        </div>
        </div>
        <h1 className="app-ios-large-title">{title}</h1>
      </header>

      {moreOpen && (
        <div className="app-more-layer" data-dock-frame>
        <button type="button" className="app-more-scrim" aria-label="Fechar menu" onClick={onCloseMore} />
        <div ref={panelRef} className="app-more-panel" role="menu" aria-label="Mais">
          {moreNavGroups.map((group, gi) => {
            const tabs = group.items.map((item, ii) => ({
              id: item.href,
              label: item.label,
              href: item.href,
              acc: MORE_ACCENT[(gi * 3 + ii) % MORE_ACCENT.length],
              icon: DockIcons[MORE_ICON[item.href] ?? "mais"],
            }))
            const activeId = tabs.find((t) => isNavActive(pathname, t.href))?.id ?? ""
            return (
              <section key={group.label} className="app-more-group">
                <p className="app-more-label">{group.label}</p>
                <LiquidDock
                  variant="more"
                  tabs={tabs}
                  geom={geomForCount(MORE_GEOM, tabs.length)}
                  activeId={activeId}
                  onSelect={onCloseMore}
                />
              </section>
            )
          })}
        </div>
        </div>
      )}
    </>
  )
}
