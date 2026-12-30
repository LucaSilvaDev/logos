import {
  BookOpen, Brain, Church, Clock, Ellipsis, Flame, GraduationCap, HandHeart, LayoutGrid, Library,
  ListChecks, NotebookPen, PenLine, Search, UserRound,
} from "lucide-react"

/** O dock: o que se usa todo dia. `home` diz a que aba pertencem as páginas de dentro. */
export const DOCK_TABS = [
  { href: "/dashboard",       home: "/dashboard",  icon: LayoutGrid,    label: "Início",   accent: "#f06a35" },
  { href: "/biblia",          home: "/biblia",     icon: BookOpen,      label: "Ler",      accent: "#b9b6ec" },
  { href: "/estudo",          home: "/estudo",     icon: GraduationCap, label: "Estudar",  accent: "#f2b632" },
  { href: "/devocional/novo", home: "/devocional", icon: PenLine,       label: "Escrever", accent: "#3ed598" },
  { icon: Ellipsis, label: "Mais", accent: "#ee4d9b" },
] as const
export const MORE_TAB = DOCK_TABS.length - 1

/** O que se abre em "Mais". */
export const MORE_ITEMS = [
  { href: "/plano",       icon: Clock,       label: "Plano",       tint: "#f2b632", wide: true },
  { href: "/devocional",  icon: NotebookPen, label: "Devocional",  tint: "#3ed598", wide: true },
  { href: "/oracoes",     icon: HandHeart,   label: "Orações",     tint: "#ee4d9b" },
  { href: "/memorizar",   icon: Brain,       label: "Memorizar",   tint: "#b9b6ec" },
  { href: "/progresso",   icon: ListChecks,  label: "Progresso",   tint: "#3ed598" },
  { href: "/busca",       icon: Search,      label: "Busca",       tint: "#f2b632" },
  { href: "/historia",    icon: Church,      label: "História",    tint: "#f06a35" },
  { href: "/escatologia", icon: Flame,       label: "Escatologia", tint: "#ee4d9b" },
  { href: "/biblioteca",  icon: Library,     label: "Biblioteca",  tint: "#b9b6ec" },
  { href: "/perfil",      icon: UserRound,   label: "Perfil",      tint: "#f06a35" },
] as const

export function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Páginas sem aba própria acendem "Mais". */
export function dockIndex(pathname: string) {
  const i = DOCK_TABS.findIndex(t => "home" in t && isNavActive(pathname, t.home))
  return i < 0 ? MORE_TAB : i
}
