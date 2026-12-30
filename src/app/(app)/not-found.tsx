import Link from "next/link"
import { BigTitle } from "@/components/layout/PageHeader"

export default function NotFound() {
  return (
    <div className="page">
      <BigTitle>Esta página não existe</BigTitle>
      <p className="page-desc mt-5!">O endereço pode ter mudado, ou o que estava aqui foi apagado.</p>
      <Link href="/dashboard" className="btn btn-main btn-big mt-8!">Ir para o início</Link>
    </div>
  )
}
