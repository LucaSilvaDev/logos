"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Check } from "lucide-react"
import { shortDay } from "@/lib/dates"

interface Prayer {
  id: string
  title: string
  content: string
  category: string
  createdAt: Date
}

const CATEGORY_LABELS: Record<string, string> = {
  personal: "Pessoal",
  family:   "Família",
  church:   "Igreja",
  missions: "Missões",
}

export function PrayerCard({ prayer }: { prayer: Prayer }) {
  const router = useRouter()
  const [state, setState] = useState<"idle" | "saving" | "error">("idle")

  async function markAnswered() {
    setState("saving")
    try {
      const res = await fetch(`/api/oracoes/${prayer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answered: true }),
      })
      if (!res.ok) throw new Error()
      router.refresh()
    } catch { setState("error") }
  }

  return (
    <article className="tile">
      <h3 className="tile-title">{prayer.title}</h3>
      {prayer.content && <p className="mt-2 whitespace-pre-line text-soft">{prayer.content}</p>}
      <p className="meta mt-auto flex justify-between gap-4 pt-5 pb-4">
        <span>{CATEGORY_LABELS[prayer.category] ?? prayer.category}</span>
        <span>{shortDay(prayer.createdAt)}</span>
      </p>
      <button type="button" onClick={markAnswered} disabled={state === "saving"} className="btn w-full">
        <Check aria-hidden />{state === "saving" ? "Guardando…" : "Deus respondeu"}
      </button>
      {state === "error" && <p role="alert" className="mt-3 text-bad">Não foi guardado. Tente de novo.</p>}
    </article>
  )
}
