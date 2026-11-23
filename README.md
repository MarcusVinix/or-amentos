# Gerador de Orçamentos — Brazão Mão de Obra (B.M.O.)

Aplicação web **mobile-first** em React + TypeScript para criar, visualizar, baixar em PDF A4 e compartilhar orçamentos diretamente no WhatsApp com os dados padrão da **Brazão Mão de Obra**.

## Recursos

- **Mobile-first**: pensado para uso rápido no celular (botões grandes, abas *Preencher* e *Ver PDF*, teclado numérico para valores).
- **4 modelos de layout selecionáveis**:
  1. **Clássico Obra** *(padrão)* — cores oficiais da logo B.M.O.
  2. **Moderno Executivo** — visual limpo e corporativo.
  3. **Clean Minimalista** — econômico para impressão.
  4. **Tradicional Grade** — inspirado na planilha original.
- **Valores flexíveis**: preencha valores por item (soma automática) ou deixe em branco e informe apenas o valor total fechado.
- **Colar lista**: cole várias linhas de serviços (ex: do WhatsApp) de uma só vez.
- **Compartilhar no WhatsApp**: envia o arquivo PDF diretamente no celular (via Web Share API) ou baixa o PDF e abre o WhatsApp com resumo pronto no computador.
- **Histórico local**: salva os orçamentos gerados no navegador para abrir ou duplicar depois.

## Rodar localmente

```bash
npm install
npm run dev
```

## Publicar na Vercel (via GitHub)

1. Suba este projeto para um repositório no seu GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: gerador de orcamentos Brazao Mao de Obra"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
   git push -u origin main
   ```
2. Acesse [vercel.com/new](https://vercel.com/new) e clique em **Import** no repositório.
3. A Vercel detecta automaticamente **Vite** (`npm run build` e pasta `dist`). Clique em **Deploy** e pronto!
