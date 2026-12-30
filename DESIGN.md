---
# gstack: design-md-format=spec
name: Selah
description: Cartas de foto que se puxam com o dedo, vidro fosco e um livro claro que vira a página.
colors:
  ink: "#0c0a14"
  on-ink: "#ffffff"
  text-muted: "rgba(255, 255, 255, 0.84)"
  glass: "rgba(14, 11, 24, 0.62)"
  glass-hover: "rgba(34, 28, 52, 0.7)"
  edge: "rgba(255, 255, 255, 0.17)"
  field: "rgba(255, 255, 255, 0.11)"
  main: "#ffffff"
  on-main: "#17121f"
  accent: "#f06a35"
  read: "#b9b6ec"
  study: "#f2b632"
  write: "#3ed598"
  more: "#ee4d9b"
  paper: "#fffefb"
  paper-ink: "#1d1a26"
  paper-muted: "#645f70"
  paper-number: "#c2410c"
  paper-dark: "#1d1929"
  paper-dark-ink: "#efecf8"
  paper-dark-number: "#ff9d73"
  success: "#8fe6bd"
  error: "#ffb8ab"
typography:
  display:
    fontFamily: Onest
    fontWeight: 600
    fontSize: clamp(3.4rem, 1.9rem + 6.6vw, 8rem)
    letterSpacing: -0.05em
  title:
    fontFamily: Onest
    fontWeight: 600
    fontSize: clamp(1.6rem, 1.3rem + 1vw, 2.2rem)
    letterSpacing: -0.035em
  body:
    fontFamily: Onest
    fontSize: 1rem
    lineHeight: 1.5
  scripture:
    fontFamily: Onest
    fontWeight: 450
    lineHeight: 1.6
  label:
    fontFamily: Onest
    fontWeight: 600
    fontSize: 15px
rounded:
  inner: 26px
  card: 34px
  full: 9999px
spacing:
  xs: 8px
  sm: 14px
  md: 22px
  lg: 34px
  gutter: clamp(18px, 3.4vw, 52px)
components:
  button-primary:
    backgroundColor: "{colors.main}"
    textColor: "{colors.on-main}"
    rounded: "{rounded.full}"
  button:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.on-ink}"
    borderColor: "{colors.edge}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.glass}"
    borderColor: "{colors.edge}"
    rounded: "{rounded.card}"
  input:
    backgroundColor: "{colors.field}"
    rounded: "{rounded.full}"
---

# Selah

## Overview

**Creative North Star:** abrir a Bíblia diante de um horizonte. A foto dá o lugar, o vidro dá os controles, o livro dá o texto.
**Product context:** app pessoal de leitura e estudo bíblico em português, usado no celular e no computador, de manhã e à noite.
**Mode per surface:** apresentação, convencer. Bíblia, ler. Início, planos, notas e orações, fazer uma tarefa.
**Key characteristics:**
- A foto que a pessoa escolheu está sempre atrás de tudo: nítida no Início, no leitor e na entrada; nas outras telas, desfocada no escuro, com a luz onde está o que importa.
- Início e leitor seguem a direção "Mergulho": a foto nítida, um título gigante e pouca coisa na tela. No leitor, o título mergulha atrás das páginas. A apresentação abre com um leque de cartas que se puxa ("Cartões vivos").
- Um título gigante por tela e um botão branco por tela.
- O dock é a única navegação fixa: uma cápsula fina de vidro. A pílula colorida com nome diz onde você está.
- O livro claro é o único objeto sólido.

## Colors

**Strategy:** foto e vidro neutros, cinco cores vivas só para dizer em que área a pessoa está.
**Light or dark:** o ambiente é sempre escuro, porque a foto manda. Só a página do livro muda entre clara e escura, pela luz de quem lê.
O branco é a ação principal. A cor viva nunca pinta um fundo grande nem um texto corrido. Os números dos versículos usam a cor própria da página.

## Typography

Onest em tudo, inclusive no texto bíblico. O peso e o tamanho fazem a hierarquia; não há segunda fonte. Títulos apertam o espaço entre letras, textos corridos não.

## Layout

Margem fluida nas laterais e conteúdo até 1240px. O Início cabe numa tela só no computador: o convite à esquerda, o arco do sol e as portas à direita. No celular vêm o convite, as portas e o arco. No celular tudo respira acima do dock. O livro mostra duas páginas a partir da largura de tablet deitado e uma página no celular.

## Elevation & Depth

A profundidade vem da foto atrás do vidro. O fundo desfocado é uma imagem já desfocada, nunca um filtro sobre a tela inteira; desfoque ao vivo só em peças pequenas: dock, painel Mais e cápsula do leitor. O vidro é fosco, quase opaco, e a beirada reflete a cor do que passa por trás. Livro, cartas e dock têm sombra.

## Shapes

Tudo arredondado: cartões com o raio maior, o que vai dentro deles com o menor, botões e campos em pílula. As folhas do livro também têm o canto redondo, inclusive durante a virada.

## Components

- **Dock:** cinco itens, 58px de altura. A aba aberta é uma pílula colorida com nome, as outras são bolinhas só com ícone. A pílula estica ao mudar de lugar.
- **Leitor:** título (livro e capítulo são dois botões), cápsula de ferramentas e livro. Nada mais na tela. O canto da folha fica levantado enquanto houver próxima página.
- **Arco do sol:** o sol anda com os dias lidos do plano: nasce à esquerda e se põe no último dia. Sem plano, fica no horizonte. O plano de hoje mora numa cápsula de vidro embaixo.
- **Portas:** quatro fotos redondas com o nome embaixo. A foto cresce um pouco sob o mouse.
- **Leque (apresentação):** no computador, clicar abre qualquer carta; no celular, o primeiro toque traz a carta para a frente e o segundo abre.
- **Versículo escolhido:** abre embaixo dele a cápsula com cinco cores e as ações.
- **Livro:** vira pelo arrasto, pelas bordas, pelas setas e pelo deslize. Um toque num versículo seleciona; não vira.
- **Botões:** encolhem um pouco ao apertar, clareiam ao passar o mouse, ficam a meia força desligados e mostram o contorno laranja no teclado.
- **Vazios e erros:** dizem o que aconteceu e trazem o próximo passo num botão.

## Do's and Don'ts

- Do: mostrar opções antes de mudar o visual.
- Do: manter contraste de 4,5 para 1 em texto sobre foto e de 3 para 1 no título gigante.
- Do: manter alvos de toque com 44px ou mais.
- Don't: menu lateral, bege, dourado, couro, letra com serifa, cantos retos, cara de livro antigo.
- Don't: lista de linhas iguais com cara de CRM, cartão dentro de cartão, barra de rolagem visível.
- Don't: etiqueta em maiúsculas sobre o título, ponto do meio separando dados, texto em degradê.

## Motion

- **Approach:** um movimento de autor, o resto discreto.
- **Easing:** saída rápida e chegada suave.
- **The one authored moment:** a folha do livro dobrando sob o dedo. O dock é o segundo gesto permitido. No Início, o sol sobe uma vez até o lugar dele.
- Só posição, escala, recorte e opacidade se movem. Com movimento reduzido, a página troca sem dobra.

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-12-29 | Visual de livro antigo recusado | Cara de antigo, cantos retos e listas de sistema não combinam com o app |
| 2026-12-29 | Visual A, Horizonte, no app inteiro | Escolhido entre três propostas abertas no navegador |
| 2026-12-29 | Início e apresentação em "Cartões vivos" | Escolhido entre três direções no Superdesign |
| 2026-12-29 | Dock vira cápsula fina de vidro fosco | O anterior era grande demais; referência de barra escura e fina |
| 2026-12-29 | Leitor em "Mergulho" | Simples e completo, como a própria Bíblia em livro |
| 2026-12-30 | Início em "Mergulho" | Bonito e simples, com "Leia a Bíblia toda e sempre!" no título |
| 2026-12-29 | Cores de capa trocadas pela escolha da foto | A capa era do visual recusado |
