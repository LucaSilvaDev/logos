import type { ReactNode } from "react"

function Ico({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  )
}

export const DockIcons = {
  inicio: (
    <Ico>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.4" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.4" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.4" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.4" />
    </Ico>
  ),
  ler: (
    <Ico>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
      <path d="M4 5.5v16" />
      <path d="M8 8h8M8 12h6" />
    </Ico>
  ),
  estudar: (
    <Ico>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.2 4.2" />
    </Ico>
  ),
  escrever: (
    <Ico>
      <path d="M5 3h8.2L19 8.8V21H5z" />
      <path d="M13 3v6h6M8 13h8M8 17h6" />
    </Ico>
  ),
  mais: (
    <Ico>
      <circle cx="5" cy="12" r="2" />
      <circle cx="18" cy="6" r="2" />
      <circle cx="18" cy="18" r="2" />
      <path d="M7 11.2 16 7.2M7 12.8l9 4" />
    </Ico>
  ),
  plano: (
    <Ico>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </Ico>
  ),
  oracoes: (
    <Ico>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10z" />
    </Ico>
  ),
  memorizar: (
    <Ico>
      <path d="M12 3c.6 4.6 3.4 7.4 9 9-5.6 1.6-8.4 4.4-9 9-.6-4.6-3.4-7.4-9-9 5.6-1.6 8.4-4.4 9-9z" />
    </Ico>
  ),
  progresso: (
    <Ico>
      <path d="M4 17 9 9l4 5 7-11" />
      <path d="M4 20h16" />
    </Ico>
  ),
  busca: (
    <Ico>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.2 4.2" />
    </Ico>
  ),
  historia: (
    <Ico>
      <path d="M4 20V6l8-3 8 3v14" />
      <path d="M12 8v12M8 20h8" />
    </Ico>
  ),
  escatologia: (
    <Ico>
      <path d="M12 3c2 4 6 6 6 11a6 6 0 1 1-12 0c0-5 4-7 6-11z" />
    </Ico>
  ),
  biblioteca: (
    <Ico>
      <path d="M4 5h5v15H4zM10 5h5v15h-5zM16 5h4v15h-4z" />
    </Ico>
  ),
  perfil: (
    <Ico>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 19.5c1.4-3.4 4-5 7-5s5.6 1.6 7 5" />
    </Ico>
  ),
} as const

export const PRIMARY_ACCENT = {
  inicio: "#E8E8E3",
  ler: "#E4531F",
  estudar: "#B9B6EC",
  escrever: "#F2B632",
  mais: "#EE4D9B",
} as const

export const MORE_ACCENT = [
  "#E4531F",
  "#B9B6EC",
  "#F2B632",
  "#3ED598",
  "#EE4D9B",
] as const
