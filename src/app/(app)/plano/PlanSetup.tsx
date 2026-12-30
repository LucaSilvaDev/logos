"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface Plan { id: string; label: string; days: number; desc: string }

export default function PlanSetup({ plans }: { plans: Plan[] }) {
  const router = useRouter()
  const [saving, setSaving] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  async function choose(planType: string) {
    setSaving(planType)
    setFailed(false)
    try {
      const res = await fetch("/api/plano/selecionar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planType }),
      })
      if (!res.ok) throw new Error()
      router.refresh()
    } catch {
      setFailed(true)
      setSaving(null)
    }
  }

  return (
    <div>
      {failed && <p role="alert" className="mb-4 text-bad">O plano não foi salvo. Tente de novo.</p>}
      <div className="tiles">
        {plans.map(plan => (
          <button key={plan.id} type="button" onClick={() => choose(plan.id)} disabled={!!saving} className="tile min-h-60">
            <span className="flex items-baseline gap-2">
              <span className="text-[4.6rem] font-semibold leading-none tracking-[-0.055em]">{plan.days}</span>
              <span className="text-[1.1rem] text-soft">dias</span>
            </span>
            <span className="tile-title mt-auto pt-6">{plan.label}</span>
            <span className="mt-1 text-soft">{saving === plan.id ? "Preparando…" : plan.desc}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
