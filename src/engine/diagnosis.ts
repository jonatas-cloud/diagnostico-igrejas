// Motor de diagnóstico 100% determinístico (seções 5 e 6). Sem rede, sem modelo de linguagem.
import { FINDINGS, FindingId, FindingText } from '../data/content';
import type { QuestionId } from '../data/questions';

export type Answers = Partial<Record<QuestionId, string>>;

export type DimensionId = 'A' | 'B' | 'C' | 'D' | 'E';

export const DIMENSIONS: Record<DimensionId, { name: string; max: number; questions: QuestionId[] }> = {
  A: { name: 'Imunidade e risco fiscal', max: 35, questions: ['p7', 'p9'] },
  B: { name: 'Prestação de contas e governança', max: 30, questions: ['p8', 'p6'] },
  C: { name: 'Operação, folha e complexidade', max: 25, questions: ['p5', 'p4', 'p4cnpj'] },
  D: { name: 'Urgência percebida', max: 10, questions: ['p10'] },
  E: { name: 'Tributação e previdência do pastor', max: 16, questions: ['irpf', 'inss'] },
};

// Tabela de pontos. Resposta ausente vale o mesmo que "não sei".
export const POINTS: Partial<Record<QuestionId, Record<string, number>>> = {
  p7: { recente: 0, antiga: 8, nunca: 18, nao_sabe_o_que_e: 18 },
  p9: { nunca: 0, questionamento: 6, intimacao: 12, imunidade: 17, nao_sei: 8 },
  p8: { atuante: 0, so_assina: 10, sem_conselho: 16, nada: 18, nao_sei: 12 },
  // P6 "Não sei informar" não consta da tabela original; adotado 8 (mesma proporção dos demais "não sei").
  p6: { contador_relatorio: 0, contador_guia: 4, tesoureiro_apoio: 8, tesoureiro_sozinho: 12, ninguem: 12, nao_sei: 8 },
  p5: { registrados: 0, prolabore: 6, direto: 10, sem: 2, nao_sei: 8 },
  p4: { '1': 0, '2a5': 8, '6mais': 12, nao_sei: 8 },
  p4cnpj: { todas: 0, algumas: 3, so_sede: 3, nao_sei: 3 }, // só conta com 2 ou mais congregações
  irpf: { sim_informe: 0, sem_informe: 5, nao_declara: 8, nao_sei: 5 }, // pulada se não há remuneração
  inss: { em_dia: 0, parcial: 5, nao: 8, nao_sei: 5 }, // pulada se não há remuneração
  p10: { imunidade: 10, prestacao: 8, tesouraria: 6, crescimento: 7, patrimonio: 7, nao_sei: 5 },
};

const MISSING_DEFAULT: Partial<Record<QuestionId, string>> = {
  p7: 'nao_sabe_o_que_e',
  p9: 'nao_sei',
  p8: 'nao_sei',
  p6: 'nao_sei',
  p5: 'nao_sei',
  p4: 'nao_sei',
  p4cnpj: 'nao_sei',
  irpf: 'nao_sei',
  inss: 'nao_sei',
  p10: 'nao_sei',
};

export function questionPoints(answers: Answers, q: QuestionId): number {
  const table = POINTS[q];
  if (!table) return 0;
  if (q === 'p4cnpj' && answers.p4 !== '2a5' && answers.p4 !== '6mais') return 0;
  if ((q === 'irpf' || q === 'inss') && answers.p5 === 'sem') return 0;
  const v = answers[q] ?? MISSING_DEFAULT[q];
  return v ? (table[v] ?? 0) : 0;
}

export interface Band {
  label: 'Baixo' | 'Moderado' | 'Elevado' | 'Alto' | 'Crítico';
  color: string;
}

export function bandFor(score: number): Band {
  if (score <= 24) return { label: 'Baixo', color: '#1E8E3E' };
  if (score <= 44) return { label: 'Moderado', color: '#F2B705' };
  if (score <= 64) return { label: 'Elevado', color: '#E8710A' };
  if (score <= 84) return { label: 'Alto', color: '#D93025' };
  return { label: 'Crítico', color: '#8B0000' };
}

export interface DimensionScore {
  id: DimensionId;
  name: string;
  value: number;
  max: number;
}

export type ProfileCode = 'FORA' | 'RESSALVA' | 'A' | 'B' | 'C' | 'PENDENTE';

export interface Framing {
  code: ProfileCode;
  text: string;
  destination?: string; // produto de destino (perfis A, B, C)
  confirmation?: string; // observação quando P4 sugere perfil diferente de P3
}

export interface Finding extends FindingText {
  id: FindingId;
  points: number;
}

export interface Diagnosis {
  score: number;
  band: Band;
  dimensions: DimensionScore[];
  topDimensions: DimensionScore[];
  reading: string;
  framing: Framing;
  findings: Finding[];
  activeNotification: boolean;
  nextSteps: string[];
}

const PROFILE_DEST: Record<'A' | 'B' | 'C', string> = {
  A: 'Essencial Congregação',
  B: 'Estratégico Multicongregação',
  C: 'Premium Governança e Expansão',
};

const PROFILE_TEXT: Record<'A' | 'B' | 'C', string> = {
  A: 'Perfil A — entrada pelo Raio-X e destino no Essencial Congregação.',
  B: 'Perfil B — entrada pelo Raio-X e destino no Estratégico Multicongregação.',
  C: 'Perfil C — destino no Premium Governança e Expansão, com limite de três clientes simultâneos e fila de espera.',
};

const RANK = { A: 1, B: 2, C: 3 } as const;

export function computeFraming(a: Answers): Framing {
  const p3 = a.p3 ?? 'nao_sei';
  const p4 = a.p4;
  const p5 = a.p5;

  if (p3 === 'ate8') {
    if (p5 === 'sem') {
      return { code: 'FORA', text: 'Fora do perfil do Essencial. Não recomendar contratação agora.' };
    }
    return {
      code: 'RESSALVA',
      text: 'Elegível com ressalva: o Essencial só entra com arrecadação mínima de R$ 8 mil por mês ou folha ativa.',
    };
  }

  const byP4: 'A' | 'B' | 'C' | undefined =
    p4 === '1' ? 'A' : p4 === '2a5' ? 'B' : p4 === '6mais' ? 'C' : undefined;

  if (p3 === 'nao_sei') {
    return {
      code: 'PENDENTE',
      text: 'Enquadramento pendente. O Raio-X é o primeiro passo e a arrecadação precisa ser levantada na conversa.',
      confirmation: byP4
        ? `Indicativo pelo número de congregações: Perfil ${byP4} (${PROFILE_DEST[byP4]}), a confirmar com a arrecadação.`
        : undefined,
    };
  }

  const byP3: 'A' | 'B' | 'C' = p3 === '8a30' ? 'A' : p3 === '30a150' ? 'B' : 'C';
  // P3 é o critério principal; as regras usam "ou", então P4 eleva o perfil quando indica um perfil maior.
  const profile = byP4 && RANK[byP4] > RANK[byP3] ? byP4 : byP3;
  let confirmation: string | undefined;
  if (byP4 && byP4 !== byP3) {
    confirmation = `Confirmação pendente: a arrecadação indica Perfil ${byP3} e o número de congregações indica Perfil ${byP4}. Validar no Raio-X.`;
  }
  return { code: profile, text: PROFILE_TEXT[profile], destination: PROFILE_DEST[profile], confirmation };
}

// Ordem da biblioteca, usada como desempate.
const FINDING_RULES: { id: FindingId; question: QuestionId; when: (a: Answers) => boolean }[] = [
  { id: 'imunidade_nunca', question: 'p7', when: (a) => a.p7 === 'nunca' || a.p7 === 'nao_sabe_o_que_e' },
  { id: 'notificacao_ativa', question: 'p9', when: (a) => a.p9 === 'intimacao' || a.p9 === 'imunidade' },
  {
    id: 'prestacao_sem_documento',
    question: 'p8',
    when: (a) => ['so_assina', 'sem_conselho', 'nada', 'nao_sei'].includes(a.p8 ?? ''),
  },
  {
    id: 'tesouraria_dependente',
    question: 'p6',
    when: (a) => ['tesoureiro_apoio', 'tesoureiro_sozinho', 'ninguem'].includes(a.p6 ?? ''),
  },
  { id: 'folha_sem_registro', question: 'p5', when: (a) => a.p5 === 'direto' || a.p5 === 'prolabore' },
  { id: 'multicongregacao', question: 'p4', when: (a) => a.p4 === '2a5' || a.p4 === '6mais' },
  {
    id: 'congregacoes_sem_cnpj',
    question: 'p4cnpj',
    when: (a) => (a.p4 === '2a5' || a.p4 === '6mais') && (a.p4cnpj === 'algumas' || a.p4cnpj === 'so_sede'),
  },
  { id: 'irpf_sem_comprovacao', question: 'irpf', when: (a) => a.p5 !== 'sem' && (a.irpf === 'sem_informe' || a.irpf === 'nao_declara') },
  { id: 'previdencia_em_aberto', question: 'inss', when: (a) => a.p5 !== 'sem' && (a.inss === 'parcial' || a.inss === 'nao') },
  { id: 'patrimonio_sucessao', question: 'p10', when: (a) => a.p10 === 'patrimonio' },
  { id: 'crescimento_sem_controle', question: 'p10', when: (a) => a.p10 === 'crescimento' },
];

export function computeFindings(a: Answers): Finding[] {
  const active = FINDING_RULES.map((r, i) => ({ r, i }))
    .filter(({ r }) => r.when(a))
    .map(({ r, i }) => ({ id: r.id, points: questionPoints(a, r.question), i }));
  if (active.length === 0) {
    return [{ id: 'nenhum_risco', points: 0, ...FINDINGS.nenhum_risco }];
  }
  return active
    .sort((x, y) => y.points - x.points || x.i - y.i)
    .slice(0, 5)
    .map(({ id, points }) => ({ id, points, ...FINDINGS[id] }));
}

export function diagnose(a: Answers): Diagnosis {
  const dimensions: DimensionScore[] = (Object.keys(DIMENSIONS) as DimensionId[]).map((id) => {
    const d = DIMENSIONS[id];
    const value = d.questions.reduce((s, q) => s + questionPoints(a, q), 0);
    return { id, name: d.name, max: d.max, value: Math.min(value, d.max) };
  });
  const total = dimensions.reduce((s, d) => s + d.value, 0);
  const maxTotal = dimensions.reduce((s, d) => s + d.max, 0);
  const score = Math.max(0, Math.min(100, Math.round((total / maxTotal) * 100)));
  const band = bandFor(score);

  // Desempate pela ordem A, B, C, D (sort estável).
  const topDimensions = [...dimensions].filter((d) => d.value > 0).sort((x, y) => y.value - x.value).slice(0, 2);

  let reading = `Criticidade ${band.label}: ${score} de 100. `;
  if (topDimensions.length === 2) {
    reading += `Os dois fatores que mais pesaram foram ${topDimensions[0].name} e ${topDimensions[1].name}.`;
  } else if (topDimensions.length === 1) {
    reading += `O fator que mais pesou foi ${topDimensions[0].name}.`;
  } else {
    reading += 'Nenhum fator pesou nas respostas.';
  }

  const framing = computeFraming(a);
  const findings = computeFindings(a);
  const activeNotification = a.p9 === 'intimacao' || a.p9 === 'imunidade';

  const nextSteps: string[] = [
    'Raio-X de Imunidade e Transparência: 45 minutos, documento por documento, com o resultado entregue por escrito.',
  ];
  if (framing.destination) {
    nextSteps.push(`Produto de destino após o Raio-X: ${framing.destination}.`);
  }
  if (activeNotification) {
    nextSteps.push('Como há notificação ativa, a agenda do Raio-X é priorizada.');
  }

  return { score, band, dimensions, topDimensions, reading, framing, findings, activeNotification, nextSteps };
}
