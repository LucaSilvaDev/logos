"use client"

import { useState } from "react"
import Link from "next/link"
import { AuthError, AuthField, AuthShell, AuthSubmit } from "@/components/auth/AuthShell"

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      if (res.ok) setSent(true)
      else if (res.status === 429) setError("Foram muitos pedidos seguidos. Espere alguns minutos e tente de novo.")
      else setError("O link não foi enviado. Tente de novo em um minuto.")
    } catch {
      setError("O link não foi enviado. Confira a conexão e tente de novo.")
    }
    setLoading(false)
  }

  if (sent) {
    return (
      <AuthShell title="Confira seu e-mail" lede={`Se houver uma conta com ${email}, o link para criar outra senha chega em instantes. Olhe também o spam.`}>
        <Link href="/entrar" className="btn btn-main">Voltar para entrar</Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Crie outra senha" lede="Digite o e-mail da sua conta e enviamos um link.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField label="E-mail" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        <AuthError>{error}</AuthError>
        <AuthSubmit loading={loading}>{loading ? "Enviando…" : "Enviar o link"}</AuthSubmit>
      </form>
      <p className="mt-7"><Link href="/entrar" className="link">Voltar para entrar</Link></p>
    </AuthShell>
  )
}
