"use client"

import { AuthShell } from "@/components/auth/AuthShell"

export default function OfflinePage() {
  return (
    <AuthShell plain title="Sem conexão" lede="Esta tela precisa de internet. Os capítulos que você já abriu neste aparelho continuam na Bíblia.">
      <div className="flex flex-wrap gap-3">
        {/* <a> de propósito: sem rede, o service worker entrega a página guardada. */}
        <a href="/biblia" className="btn btn-main">Abrir a Bíblia</a>
        <button type="button" onClick={() => window.location.reload()} className="btn">Tentar de novo</button>
      </div>
    </AuthShell>
  )
}
