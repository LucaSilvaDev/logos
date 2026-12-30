# Selah

Um app de estudo bíblico em português. A Bíblia abre como um livro: você vira a página para continuar a leitura.

## O que ele faz

**Bíblia**
- Livro com página que vira: arraste o canto ou o meio da folha, deslize no celular, use as setas do teclado ou toque nas bordas. No fim de um capítulo a virada leva ao próximo.
- NVI, NAA, NVT e Bíblia Livre, com comparação de versões versículo a versículo.
- Grifos em quatro cores, marcadores, nota por versículo e nota do capítulo.
- Versículo como imagem 1080×1350, com a foto de fundo que a pessoa escolheu.
- Modo foco, tamanho da letra, página clara ou escura.

**Escrever e estudar**
- Devocional com editor, referência, marcadores e PDF.
- Notas de estudo por livro (exegese, teologia, aplicação, palavra, referência cruzada), com nota rápida e PDF.
- Orações: pedidos abertos e respondidos, a oração da hora e orações da Bíblia e da história.
- Memorizar: cartões com os versículos grifados, o Breve Catecismo de Westminster ou dez versículos ao acaso.

**Acompanhar**
- Oito planos de leitura, progresso por livro e dias seguidos de leitura.
- Lembrete diário por notificação, na hora escolhida no Perfil.
- História da igreja em linha do tempo, notas de escatologia e biblioteca.
- Busca nos versículos e no que você escreveu.

Funciona como app instalado (PWA) e tem projeto iOS com Capacitor em `ios/`.

## Rodar no computador

Precisa de Node.js 22 ou mais novo.

```bash
npm install
npm run dev:local
```

`dev:local` abre http://localhost:3100 com um banco só seu em `.local/dev-local.db` e cria uma conta de teste; o login fica em `.local/conta-de-teste.json`. Para recomeçar do zero: `npm run dev:local -- --reset`.

> `npm run dev` lê o `.env.local`. Se ele tiver `TURSO_DATABASE_URL`, tudo o que você fizer ali vale no banco de produção.

As variáveis de ambiente estão explicadas em `.env.example`.

| Comando | Para quê |
|---|---|
| `npm run dev:local` | Desenvolver com o banco local |
| `npm test` | Testes (Vitest) |
| `npm run lint` | ESLint |
| `npm run build` | Compilar para produção |
| `node scripts/raster-icons.mjs` | Gerar de novo os ícones e as telas de abertura |
| `npm run cap:sync` | Atualizar o projeto iOS |

## Como é feito

Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Prisma 7 com libSQL/Turso, NextAuth v5, TipTap, Resend, Web Push e Vercel.

```
src/
  app/(app)/            páginas de quem entrou
  app/(auth)/           entrar, cadastro e senha
  app/api/              rotas da API
  components/bible/     o livro, a barra do leitor e os painéis
  components/layout/    foto de fundo, dock e cabeçalhos
  components/landing/   página de apresentação
  hooks/useBiblePage.ts texto, posição, grifos, marcadores e notas do leitor
  lib/                  regras puras (dobra da página, planos, datas, PDF), com testes ao lado
prisma/                 modelos e migrações
```

- **A virada.** `lib/page-fold.ts` calcula a dobra a partir do ponto em que a folha é segurada; `components/bible/book/BibleBook.tsx` desenha. Só `transform`, `opacity` e recortes mudam durante o gesto.
- **Datas.** O servidor roda em UTC. Toda data mostrada ou contada passa por `lib/dates.ts`, no horário de Brasília.
- **Lembrete.** `vercel.json` chama `/api/push/send` a cada hora, protegido por `CRON_SECRET`.

## Segurança

- Todas as rotas de dados exigem sessão e filtram pelo dono do registro.
- Entrada validada com zod; HTML do editor passa por uma lista de marcações permitidas (`lib/sanitize.ts`).
- Login, cadastro e recuperação de senha não revelam se um e-mail existe.
- HSTS, CSP (que também proíbe abrir o app dentro de outro site), `Referrer-Policy` e `Permissions-Policy` em `next.config.ts`.

## Créditos

- João 1 na página de apresentação: Bíblia Livre, de Diego Santos, Mario Sérgio e Marco Teles, [CC BY 3.0 BR](https://creativecommons.org/licenses/by/3.0/br/).
- Fotos: Unsplash.
- NVI, NAA e NVT pertencem às suas editoras e são carregadas dos serviços de leitura, com cache.
- Uso pessoal e portfólio; veja `LICENSE`.
