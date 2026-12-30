import Link from "next/link"
import { AuthShell } from "@/components/auth/AuthShell"

export default function NotFound() {
  return (
    <AuthShell plain title="Esta página não existe" lede="O endereço pode ter mudado, ou o que estava aqui foi apagado.">
      <Link href="/dashboard" className="btn btn-main">Ir para o início</Link>
    </AuthShell>
  )
}
