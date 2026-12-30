import { Bead } from "@/components/Bead"
import { DOCK_TABS, MORE_ITEMS } from "@/lib/nav"
import { cn } from "@/lib/utils"

/** A gota que o menu usa para esta página. */
function beadOf(href: string) {
  const item = MORE_ITEMS.find(i => i.href === href)
  if (item) return <Bead icon={item.icon} tint={item.tint} />
  const tab = DOCK_TABS.find(t => "href" in t && t.href === href)
  return tab && <Bead icon={tab.icon} tint={tab.accent} />
}

/** Título gigante. Um nome comprido desce um tamanho em vez de ocupar a tela inteira. */
export function BigTitle({ children: text, className, of }: {
  children: string
  className?: string
  /** Endereço no menu: o título ganha a gota dessa página. */
  of?: string
}) {
  const word = Math.max(...text.split(/\s+/).map(w => w.length))
  const size = text.length > 32 || word > 16 ? "is-long" : text.length > 14 || word > 11 ? "is-mid" : undefined
  const bead = of && beadOf(of)
  return <h1 className={cn("page-title", size, bead && "has-bead", className)}>{bead}{bead ? <span className="min-w-0">{text}</span> : text}</h1>
}

export function PageHeader({ title, of, description, action }: {
  title: string
  of?: string
  description?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
      <div className="min-w-0">
        <BigTitle of={of}>{title}</BigTitle>
        {description && <p className="page-desc">{description}</p>}
      </div>
      {action}
    </header>
  )
}
