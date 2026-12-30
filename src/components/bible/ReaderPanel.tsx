"use client"

import { useLayoutEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

/** Painel de apoio no rodapé: o texto do livro continua visível atrás dele.
 *  Vai para o body porque o conteúdo do app fica abaixo do dock. */
export function ReaderPanel({ title, onClose, children }: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  return createPortal(
    <section className="rp" role="dialog" aria-label={title}>
      <header className="rp-head">
        <h2 className="rp-title">{title}</h2>
        <button type="button" className="rp-close" onClick={onClose} aria-label="Fechar"><X aria-hidden /></button>
      </header>
      {children}
    </section>,
    document.body,
  )
}

/** Janela nativa: fica acima de tudo, prende o foco e o devolve ao fechar. */
export function ReaderDialog({ label, className, onClose, children }: {
  label: string
  className?: string
  onClose: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  // Antes dos efeitos dos filhos: o seletor de livros mede a tela ao montar.
  useLayoutEffect(() => {
    const el = ref.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={cn("rd", className)}
      aria-label={label}
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      {children}
    </dialog>
  )
}
