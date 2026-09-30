"use client"

import { forwardRef } from "react"
import { usePathname } from "next/navigation"
import { LiquidDock } from "@/components/layout/liquid-dock/LiquidDock"
import { PRIMARY_GEOM } from "@/components/layout/liquid-dock/engine"
import { DockIcons, PRIMARY_ACCENT } from "@/components/layout/liquid-dock/icons"
import { isNavActive } from "@/lib/nav"

interface SelahSableDockProps {
  moreOpen: boolean
  onToggleMore: () => void
  onCloseMore: () => void
}

export const SelahSableDock = forwardRef<HTMLElement, SelahSableDockProps>(
  function SelahSableDock({ moreOpen, onToggleMore, onCloseMore }, _ref) {
    const pathname = usePathname()
    const tabs = [
      { id: "inicio", label: "Início", href: "/dashboard", acc: PRIMARY_ACCENT.inicio, icon: DockIcons.inicio },
      { id: "ler", label: "Ler", href: "/biblia", acc: PRIMARY_ACCENT.ler, icon: DockIcons.ler },
      { id: "estudar", label: "Estudar", href: "/estudo", acc: PRIMARY_ACCENT.estudar, icon: DockIcons.estudar },
      { id: "escrever", label: "Escrever", href: "/devocional/novo", acc: PRIMARY_ACCENT.escrever, icon: DockIcons.escrever },
      { id: "mais", label: "Mais", acc: PRIMARY_ACCENT.mais, icon: DockIcons.mais },
    ]

    const activeId = moreOpen
      ? "mais"
      : tabs.find((t) => t.href && isNavActive(pathname, t.href))?.id ?? "inicio"

    return (
      <LiquidDock
        className="selah-liquid-dock"
        tabs={tabs}
        geom={PRIMARY_GEOM}
        activeId={activeId}
        onSelect={(id) => {
          if (id === "mais") onToggleMore()
          else onCloseMore()
        }}
      />
    )
  },
)
