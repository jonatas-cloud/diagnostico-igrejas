# Diagnóstico Toledo — Sessão de Qualificação

App web (React + TypeScript + Vite) usado pelo SDR durante a call de qualificação com igrejas.
12 perguntas (10 quando a igreja não remunera o pastor), score de criticidade determinístico (sem IA, sem backend, sem chave de API) e exportação em PDF.

## Rodar
```bash
npm install
npm run dev          # desenvolvimento em http://localhost:5173
npm test             # testes do motor de pontuação
npm run build        # versão para hospedar (pasta dist/)
npm run build:single # um único index.html autocontido (pasta dist-single/), funciona offline
```

## Estrutura
- `src/data/questions.ts` — as 10 perguntas, alternativas e linha de apoio ao SDR
- `src/data/content.ts` — biblioteca de achados, aviso fixo e condições do Raio-X
- `src/engine/diagnosis.ts` — tabela de pontos, faixas, enquadramento, achados e próximo passo
- `src/components/` — OpeningScreen, QuestionScreen, ProgressBar, ResultScreen, Report, ScoreCard, RiskMap, FindingCard
- `src/pdf/exportPdf.ts` — exportação com jsPDF + html2canvas, nome do arquivo e fallback de impressão

## Decisões de interpretação
- P1 e P6 ganharam a opção "Não sei informar" (a spec exige essa opção em toda pergunta). P6 "não sei" vale 8 pontos
  (mesma proporção dos demais "não sei"); P1 não pontua. P2 tem o botão "Não sei informar", que só avança.
- Enquadramento: P3 é o critério principal. Quando P4 indica perfil maior (regra "ou"), o perfil sobe e aparece
  uma observação "Confirmação pendente". P3 até R$ 8 mil com P5 "não sei" cai em "Elegível com ressalva".
- Achados ordenados pelos pontos da pergunta que os ativa; empate segue a ordem da biblioteca. Máximo de 5.
  Se menos de 3 condições forem verdadeiras, mostra só as verdadeiras (o app não inventa achado).
- A sessão fica salva no navegador (localStorage) para não perder a call se a página recarregar. "Nova sessão" limpa.

## Publicação (Vercel)
- Projeto Vercel importado deste repositório (framework Vite, build `npm run build`, saída `dist/`), configurado em `vercel.json`.
- Domínio: `diagnostico-igrejas.grupotoledo.app.br` (cada projeto do Grupo Toledo ganha um subdomínio de `grupotoledo.app.br`).
- Todo push na branch `main` publica automaticamente.

## Identidade visual
Cores e logos seguem o Guia de Uso da Marca e a apresentação institucional: verde-escuro `#04372E`, verde-limão `#43D204`,
fonte Inter (embutida via @fontsource, funciona offline) e as logos oficiais em `src/assets/`. Dados de contato do escritório
ficam em `src/data/brand.ts`.

## Dados do contato (lead)
A tela de abertura coleta nome do contato, e-mail e WhatsApp (todos opcionais). Eles aparecem no cabeçalho da tela e do PDF,
junto com o cargo (P1) e um código único do diagnóstico (ex.: `DT-20261211-7K2Q`), que também vai no rodapé do PDF e no e-mail.

## Envio por e-mail
O botão "Enviar por e-mail" tenta, nesta ordem:
1. **Envio automático** pela função `api/enviar-diagnostico.ts` (Vercel + Resend), com o PDF anexado, cópia oculta para o escritório
   e, opcionalmente, os dados do lead enviados para uma base via webhook. Fica desligada até configurar na Vercel:
   `RESEND_API_KEY`, `EMAIL_FROM`, e opcionalmente `EMAIL_COPIA` e `LEADS_WEBHOOK_URL`.
2. **Compartilhamento do celular** com o PDF anexado (Gmail, Outlook, WhatsApp), quando o envio automático não está ativo.
3. **Download do PDF + e-mail com a mensagem pronta** (mailto) e botão para copiar o texto, no computador.

## Perguntas de congregações/CNPJ, IRPF e INSS (dez/2026)
- P4 virou "Quantas congregações sua igreja possui e quais delas possuem CNPJ?", com dois grupos de toque na mesma tela.
  Quantidade: 1 = 0, 2 a 5 = 8, 6 ou mais = 12, não sei = 8. CNPJ (só com 2 ou mais): todas = 0, algumas = 3, só a sede = 3, não sei = 3.
- Novas P6 (IRPF do pastor) e P7 (INSS do pastor), de 0 a 8 pontos cada, na dimensão E "Tributação e previdência do pastor" (máx. 16).
  São puladas quando a P5 é "Não há remuneração hoje".
- Máximo total de 116 pontos, convertido para 0 a 100. As faixas não mudaram.
- Novos achados: Congregações sem CNPJ, IRPF do pastor sem comprovação, Previdência do pastor em aberto.
- Os ids internos das perguntas antigas não mudaram (p6 ainda é "quem fecha a contabilidade"); o número exibido vem da posição.
