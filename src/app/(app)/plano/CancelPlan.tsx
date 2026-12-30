"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function CancelPlan() {
  const router = useRouter()
  const [step, setStep] = useState<"idle" | "asking" | "saving" | "error">("idle")

  async function cancel() {
    setStep("saving")
    try {
      const res = await fetch("/api/plano/cancelar", { method: "POST" })
      if (!res.ok) throw new Error()
      router.refresh()
    } catch { setStep("error") }
  }

  if (step === "idle") {
    return <button type="button" onClick={() => setStep("asking")} className="btn">Trocar de plano</button>
  }
  return (
    <div className="glass">
      <p className="mb-5 max-w-[36em] text-[17px]">
        {step === "error" ? "O plano não foi encerrado. Tente de novo." : "Trocar de plano apaga os dias marcados neste. Seus grifos e notas ficam."}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={cancel} disabled={step === "saving"} className="btn text-bad">
          {step === "saving" ? "Encerrando…" : "Encerrar e escolher outro"}
        </button>
        <button type="button" onClick={() => setStep("idle")} className="btn btn-bare">Continuar neste</button>
      </div>
    </div>
  )
}
