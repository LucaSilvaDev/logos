"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Search } from "lucide-react"
import { Backdrop } from "@/components/layout/Backdrop"
import { LiquidDock } from "@/components/layout/dock/LiquidDock"
import { DOCK_TABS, dockIndex, isNavActive, MORE_ITEMS, MORE_TAB } from "@/lib/nav"
import { cn } from "@/lib/utils"

export function AppShell({ children, userName }: { children: React.ReactNode; userName?: string | null }) {
  const pathname = usePathname()
  // Guarda em que página "Mais" foi aberto: mudar de página fecha sozinho.
  const [moreAt, setMoreAt] = useState<string | null>(null)
  const more = moreAt === pathname
  const reading = pathname === "/biblia"

  return (
    <>
      <Backdrop view={pathname === "/dashboard" ? "day" : reading ? "book" : "page"} />

      {!reading && (
        <header className="topbar">
          <Link href="/dashboard" className="wordmark">Selah</Link>
          <div className="flex gap-2.5">
            <Link href="/busca" className="round" aria-label="Buscar"><Search aria-hidden /></Link>
            <Link href="/perfil" className="round avatar" aria-label="Perfil">{(userName?.trim()[0] ?? "S").toUpperCase()}</Link>
          </div>
        </header>
      )}

      <main className="app-main" key={pathname} inert={more}>{children}</main>

      {more && <MorePanel pathname={pathname} onClose={() => setMoreAt(null)} />}
      <LiquidDock
        tabs={DOCK_TABS} active={more ? MORE_TAB : dockIndex(pathname)}
        expanded={more}
        onSelect={i => setMoreAt(i === MORE_TAB && !more ? pathname : null)}
      />
    </>
  )
}

function MorePanel({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    ref.current?.querySelector("a")?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      opener?.focus({ preventScroll: true })
    }
  }, [onClose])

  return (
    <>
      <div className="more-veil" onClick={onClose} aria-hidden />
      <div ref={ref} className="more" role="dialog" aria-label="Mais páginas">
        {MORE_ITEMS.map(({ href, icon: Icon, label, tint, ...item }) => (
          <Link
            key={href} href={href} aria-current={isNavActive(pathname, href) ? "page" : undefined} onClick={onClose}
            className={cn("more-item", "wide" in item && "is-wide")} style={{ "--tint": tint } as React.CSSProperties}
          >
            <Icon aria-hidden />{label}
          </Link>
        ))}
      </div>
    </>
  )
}
