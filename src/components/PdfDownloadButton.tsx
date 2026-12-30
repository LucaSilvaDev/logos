"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

export function PdfDownloadButton({ href }: { href: string }) {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle")

  async function download() {
    setState("loading")
    try {
      const res = await fetch(href)
      if (!res.ok) throw new Error()
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement("a")
      a.download = res.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "selah.pdf"
      a.href = url
      a.click()
      URL.revokeObjectURL(url)
      setState("idle")
    } catch { setState("error") }
  }

  return (
    <button type="button" onClick={download} disabled={state === "loading"} aria-live="polite" className="btn btn-small">
      {state === "loading" && <Loader2 className="animate-spin" aria-hidden />}
      {state === "loading" ? "Gerando…" : state === "error" ? "Falhou, tentar de novo" : "Baixar PDF"}
    </button>
  )
}
