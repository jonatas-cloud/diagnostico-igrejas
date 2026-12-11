# Diagnóstico Toledo — Sessão de Qualificação

App web (React + TypeScript + Vite) usado pelo SDR durante a call de qualificação com igrejas.
10 perguntas, score de criticidade determinístico (sem IA, sem backend, sem chave de API) e exportação em PDF.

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
