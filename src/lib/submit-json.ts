/** Envia JSON e lança um erro que pode ir para a tela quando o servidor recusa ou a rede cai. */
export async function submitJson(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).catch(() => null)
  if (!res) throw new Error("Sem conexão com o Selah. Seu texto continua aqui: confira a internet e tente de novo.")
  if (res.status === 401) throw new Error("Sua sessão terminou. Copie o texto, entre de novo e cole aqui.")
  if (!res.ok) throw new Error("O servidor não aceitou o envio. Seu texto continua aqui: tente de novo em um minuto.")
  return res.status === 204 ? null : res.json().catch(() => null)
}
