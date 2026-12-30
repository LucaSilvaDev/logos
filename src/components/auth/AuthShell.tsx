"use client"

import { useId, useState } from "react"
import Link from "next/link"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Backdrop } from "@/components/layout/Backdrop"
import { BigTitle } from "@/components/layout/PageHeader"

/** A foto inteira, o título grande e o formulário num cartão de vidro. Com `plain`, só os botões. */
export function AuthShell({ title, lede, plain = false, children }: { title: string; lede?: string; plain?: boolean; children: React.ReactNode }) {
  return (
    <>
      <Backdrop view="photo" />
      <main className="auth">
        <Link href="/" className="wordmark">Selah</Link>
        <div className="auth-hello">
          <BigTitle>{title}</BigTitle>
          {lede && <p className="page-desc">{lede}</p>}
          {plain && <div className="mt-8">{children}</div>}
        </div>
        {!plain && <div className="auth-card glass frost">{children}</div>}
      </main>
    </>
  )
}

export function AuthField({ label, hint, ...input }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const secret = input.type === "password"
  return (
    <div className="field">
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input
          {...input} id={id} required
          type={secret && visible ? "text" : input.type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={secret ? "input pr-14!" : "input"}
        />
        {secret && (
          <button
            type="button" onClick={() => setVisible(v => !v)}
            aria-label={visible ? "Esconder a senha" : "Mostrar a senha"} aria-pressed={visible}
            className="absolute inset-y-0 right-0 grid w-14 place-items-center rounded-full text-soft hover:text-strong"
          >
            {visible ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="meta mt-1.5">{hint}</p>}
    </div>
  )
}

export function AuthSubmit({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={loading} className="btn btn-main w-full">
      {loading && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function AuthError({ children }: { children: React.ReactNode }) {
  return children ? <p role="alert" className="text-[15px] leading-relaxed text-bad">{children}</p> : null
}

export function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}
