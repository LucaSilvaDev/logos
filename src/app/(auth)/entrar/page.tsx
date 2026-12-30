"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { AuthError, AuthField, AuthShell, AuthSubmit, GoogleMark } from "@/components/auth/AuthShell"
import { safeAppPath } from "@/lib/safe-next"

function LoginForm() {
  const params = useSearchParams()
  const nextPath = safeAppPath(params.get("callbackUrl") ?? params.get("next"))
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  // O Google devolve a pessoa para cá com ?error= quando algo não deu certo lá.
  const [error, setError] = useState(params.get("error") ? "Não foi possível entrar com o Google. Tente de novo ou use seu e-mail e senha." : "")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (!result?.error) { window.location.href = nextPath; return }
      setError("E-mail ou senha não conferem. Confira os dois ou crie uma senha nova.")
    } catch {
      setError("Não deu para entrar agora. Confira a conexão e tente de novo.")
    }
    setLoading(false)
  }

  return (
    <AuthShell title="Continue a leitura" lede="Seu plano, seus grifos e o último capítulo esperam por você.">
      <button type="button" onClick={() => signIn("google", { callbackUrl: nextPath })} className="btn w-full">
        <GoogleMark />Entrar com Google
      </button>
      <div className="auth-or">ou com seu e-mail</div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField label="E-mail" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        <AuthField label="Senha" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
        <AuthError>{error}</AuthError>
        <AuthSubmit loading={loading}>{loading ? "Entrando…" : "Entrar"}</AuthSubmit>
      </form>

      <div className="mt-7 flex flex-wrap justify-between gap-x-6 gap-y-3">
        <Link href={`/cadastro?callbackUrl=${encodeURIComponent(nextPath)}`} className="link">Criar uma conta</Link>
        <Link href="/esqueci-senha" className="link">Esqueci a senha</Link>
      </div>
    </AuthShell>
  )
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>
}
