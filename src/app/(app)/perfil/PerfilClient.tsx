"use client"

import { useEffect, useState } from "react"
import { signOut } from "next-auth/react"
import { PageHeader } from "@/components/layout/PageHeader"
import { ScenePicker, ThemePicker } from "@/components/LookPickers"
import { submitJson } from "@/lib/submit-json"

const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`)
const pad = (n: number) => String(n).padStart(2, "0")

/** O lembrete é guardado em UTC e mostrado na hora do aparelho. */
function toUtc(local: string) {
  const d = new Date()
  d.setHours(Number(local.slice(0, 2)), 0, 0, 0)
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}
function toLocal(utc: string) {
  const d = new Date()
  d.setUTCHours(Number(utc.slice(0, 2)), Number(utc.slice(3)), 0, 0)
  return `${pad(d.getHours())}:00`
}

function keyBytes(base64: string) {
  const raw = atob((base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"))
  return Uint8Array.from(raw, c => c.charCodeAt(0))
}

export function PerfilClient({ userName, userEmail, reminder }: { userName?: string | null; userEmail?: string | null; reminder: string | null }) {
  return (
    <div className="page">
      <PageHeader of="/perfil" title={userName?.trim().split(" ")[0] || "Sua conta"} description={userEmail} />

      <div className="grid gap-3.5 lg:grid-cols-2">
        <section className="glass lg:row-span-2">
          <h2 className="section-title">Foto de fundo</h2>
          <p className="page-desc mb-6">Ela fica atrás do livro, do início e das imagens que você envia.</p>
          <ScenePicker />
        </section>
        <section className="glass">
          <h2 className="section-title">Página do livro</h2>
          <p className="page-desc mb-6">Vale para a Bíblia e para as folhas de escrever.</p>
          <ThemePicker />
        </section>
        <Reminder saved={reminder} />
      </div>

      <button type="button" onClick={() => signOut({ callbackUrl: "/entrar" })} className="btn">Sair da conta</button>
    </div>
  )
}

type Push = "checking" | "unsupported" | "blocked" | "off" | "on"

function Reminder({ saved }: { saved: string | null }) {
  const [push, setPush] = useState<Push>("checking")
  const [time, setTime] = useState("")
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")

  useEffect(() => {
    let live = true
    void (async () => {
      const reg = "serviceWorker" in navigator && "PushManager" in window ? await navigator.serviceWorker.getRegistration() : null
      const sub = await reg?.pushManager.getSubscription()
      if (!live) return
      setPush(!reg ? "unsupported" : Notification.permission === "denied" ? "blocked" : sub ? "on" : "off")
      if (saved) setTime(toLocal(saved))
    })()
    return () => { live = false }
  }, [saved])

  async function work(job: () => Promise<string>) {
    setBusy(true)
    setNote("")
    try { setNote(await job()) } catch { setNote("Não deu certo. Confira a conexão e tente de novo.") }
    setBusy(false)
  }

  const turnOn = () => work(async () => {
    const reg = await navigator.serviceWorker.ready
    if (await Notification.requestPermission() !== "granted") { setPush(Notification.permission === "denied" ? "blocked" : "off"); return "" }
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? ""),
    })
    await submitJson("/api/push/subscribe", "POST", sub.toJSON())
    setPush("on")
    return time ? "" : "Escolha o horário."
  })
  const turnOff = () => work(async () => {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription()
    if (sub) {
      await submitJson("/api/push/subscribe", "DELETE", { endpoint: sub.endpoint })
      await sub.unsubscribe()
    }
    setPush("off")
    return "Lembrete desligado neste aparelho."
  })
  const choose = (next: string) => work(async () => {
    await submitJson("/api/perfil", "PATCH", { dailyReminderTime: next ? toUtc(next) : null })
    setTime(next)
    return next ? `Lembrete salvo para as ${next}.` : "Horário removido."
  })

  return (
    <section className="glass">
      <h2 className="section-title">Lembrete diário</h2>
      <p className="page-desc mb-6">
        {push === "unsupported" ? "Este navegador não recebe avisos. No iPhone, adicione o Selah à tela de início e abra por lá."
          : push === "blocked" ? "Os avisos do Selah estão bloqueados. Libere nas configurações do navegador e volte aqui."
          : push === "on" ? "Um aviso neste aparelho, uma vez por dia."
          : "Receba um aviso para ler, no horário que você escolher."}
      </p>
      {push === "off" && <button type="button" onClick={turnOn} disabled={busy} className="btn btn-main">Ligar o lembrete</button>}
      {push === "on" && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="w-36"><span className="label">Horário</span>
            <select value={time} onChange={e => void choose(e.target.value)} disabled={busy} className="input">
              <option value="">Sem horário</option>
              {HOURS.map(h => <option key={h}>{h}</option>)}
            </select>
          </label>
          <button type="button" onClick={turnOff} disabled={busy} className="btn">Desligar</button>
        </div>
      )}
      <p aria-live="polite" className="meta mt-3 empty:hidden">{note}</p>
    </section>
  )
}
