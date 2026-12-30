"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AuthError, AuthField, AuthShell, AuthSubmit } from "@/components/auth/AuthShell"

function ResetForm() {
  const params = useSearchParams()
  const token = params.get("token") ?? ""
  const email = params.get("email") ?? ""
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) { setError("As duas senhas estão diferentes. Digite a mesma nos dois campos."); return }
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password }),
      })
      if (res.ok) { setDone(true); return }
      const data = await res.json().catch(() => null)
      setError(data?.error ?? "A senha não foi salva. Tente de novo em um minuto.")
    } catch {
      setError("A senha não foi salva. Confira a conexão e tente de novo.")
    }
    setLoading(false)
  }

  if (!token || !email) {
    return (
      <AuthShell title="Este link não vale mais" lede="Ele pode ter vencido ou já ter sido usado.">
        <Link href="/esqueci-senha" className="btn btn-main">Pedir outro link</Link>
      </AuthShell>
    )
  }

  if (done) {
    return (
      <AuthShell title="Senha salva" lede="Entre com ela para voltar à leitura.">
        <Link href="/entrar" className="btn btn-main">Entrar</Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Escolha a nova senha">
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField label="Nova senha" type="password" autoComplete="new-password" minLength={8} hint="Use 8 caracteres ou mais." value={password} onChange={e => setPassword(e.target.value)} />
        <AuthField label="Repita a nova senha" type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} />
        <AuthError>{error}</AuthError>
        <AuthSubmit loading={loading}>{loading ? "Salvando…" : "Salvar a nova senha"}</AuthSubmit>
      </form>
    </AuthShell>
  )
}

export default function RedefinirSenhaPage() {
  return <Suspense><ResetForm /></Suspense>
}
