"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { AuthError, AuthField, AuthShell, AuthSubmit, GoogleMark } from "@/components/auth/AuthShell"
import { safeAppPath } from "@/lib/safe-next"

function CadastroForm() {
  const params = useSearchParams()
  const nextPath = safeAppPath(params.get("callbackUrl") ?? params.get("next"))
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })
      if (res.ok) {
        await signIn("credentials", { email, password, callbackUrl: nextPath })
        return
      }
      const data = await res.json().catch(() => null)
      setError(data?.error ?? "A conta não foi criada. Tente de novo em um minuto.")
    } catch {
      setError("A conta não foi criada. Confira a conexão e tente de novo.")
    }
    setLoading(false)
  }

  return (
    <AuthShell title="Crie sua conta" lede="Para guardar grifos, notas e o ponto da leitura em qualquer aparelho.">
      <button type="button" onClick={() => signIn("google", { callbackUrl: nextPath })} className="btn w-full">
        <GoogleMark />Continuar com Google
      </button>
      <div className="auth-or">ou com seu e-mail</div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField label="Nome" type="text" autoComplete="name" value={name} onChange={e => setName(e.target.value)} />
        <AuthField label="E-mail" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        <AuthField label="Senha" type="password" autoComplete="new-password" minLength={8} hint="Use 8 caracteres ou mais." value={password} onChange={e => setPassword(e.target.value)} />
        <AuthError>{error}</AuthError>
        <AuthSubmit loading={loading}>{loading ? "Criando…" : "Criar conta"}</AuthSubmit>
      </form>

      <p className="meta mt-7">
        Já tem conta? <Link href={`/entrar?callbackUrl=${encodeURIComponent(nextPath)}`} className="link text-strong">Entrar</Link>
      </p>
    </AuthShell>
  )
}

export default function CadastroPage() {
  return <Suspense><CadastroForm /></Suspense>
}
