import type { LucideIcon } from "lucide-react"

/** A gota colorida do dock, usada também nas cartas e nos títulos. */
export function Bead({ icon: Icon, tint }: { icon: LucideIcon; tint: string }) {
  return <span className="bead" style={{ "--acc": tint } as React.CSSProperties} aria-hidden><Icon /></span>
}
