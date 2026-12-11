// Enunciados e alternativas exatamente conforme a especificação (seção 4).
// `value` é a chave interna usada pelo motor de pontuação.

// Os ids são estáveis (o número exibido vem da posição na lista). p4cnpj, irpf e inss entraram depois.
export type QuestionId = 'p1' | 'p2' | 'p3' | 'p4' | 'p4cnpj' | 'p5' | 'irpf' | 'inss' | 'p6' | 'p7' | 'p8' | 'p9' | 'p10';

export interface Option {
  value: string;
  label: string;
}

export interface ChoiceQuestion {
  id: QuestionId;
  kind: 'choice';
  title: string;
  hint: string; // linha de apoio ao SDR (só na tela, nunca no PDF)
  options: Option[];
}

export interface TextQuestion {
  id: 'p2';
  kind: 'text';
  title: string;
  hint: string;
}

// Pergunta com dois grupos de toque na mesma tela (congregações e CNPJ).
export interface DoubleQuestion {
  id: 'p4';
  kind: 'double';
  title: string;
  hint: string;
  first: { label: string; options: Option[] };
  second: { id: 'p4cnpj'; label: string; options: Option[]; showWhen: (first: string | undefined) => boolean };
}

export type Question = ChoiceQuestion | TextQuestion | DoubleQuestion;

export const NAO_SEI = 'nao_sei';

export const QUESTIONS: Question[] = [
  {
    id: 'p1',
    kind: 'choice',
    title: 'Qual é o seu papel na igreja?',
    hint: 'Se não for o pastor presidente, pergunte: quem mais participa da decisão de contratar?',
    options: [
      { value: 'pastor', label: 'Pastor presidente (decide a contratação)' },
      { value: 'tesoureiro', label: 'Tesoureiro (influencia a decisão)' },
      { value: 'conselheiro', label: 'Conselheiro fiscal (aprova a prestação de contas)' },
      { value: 'convencao', label: 'Liderança de convenção ou campo' },
      { value: 'outro', label: 'Outro' },
      { value: NAO_SEI, label: 'Não sei informar' },
    ],
  },
  {
    id: 'p2',
    kind: 'text',
    title: 'Qual o nome da igreja e a cidade?',
    hint: 'Pode deixar em branco. O nome aparece no cabeçalho e no nome do arquivo PDF.',
  },
  {
    id: 'p3',
    kind: 'choice',
    title: 'Qual a arrecadação média mensal da igreja?',
    hint: 'Se ele não souber o número, pergunte pela faixa: dízimos e ofertas somados em um mês comum.',
    options: [
      { value: 'ate8', label: 'Até R$ 8 mil' },
      { value: '8a30', label: 'De R$ 8 mil a R$ 30 mil' },
      { value: '30a150', label: 'De R$ 30 mil a R$ 150 mil' },
      { value: 'acima150', label: 'Acima de R$ 150 mil' },
      { value: NAO_SEI, label: 'Não sei informar' },
    ],
  },
  {
    id: 'p4',
    kind: 'double',
    title: 'Quantas congregações sua igreja possui e quais delas possuem CNPJ?',
    hint: 'Conte a sede como uma. Congregação com CNPJ de filial da sede conta como tendo CNPJ.',
    first: {
      label: 'Quantas congregações, contando a sede',
      options: [
        { value: '1', label: '1 (só a sede)' },
        { value: '2a5', label: '2 a 5' },
        { value: '6mais', label: '6 ou mais' },
        { value: NAO_SEI, label: 'Não sei informar' },
      ],
    },
    second: {
      id: 'p4cnpj',
      label: 'Quais delas possuem CNPJ',
      showWhen: (v) => v === '2a5' || v === '6mais',
      options: [
        { value: 'todas', label: 'Todas têm CNPJ (próprio ou de filial)' },
        { value: 'algumas', label: 'Algumas têm, outras não' },
        { value: 'so_sede', label: 'Só a sede tem CNPJ' },
        { value: NAO_SEI, label: 'Não sei informar' },
      ],
    },
  },
  {
    id: 'p5',
    kind: 'choice',
    title: 'Como pastores e obreiros são remunerados hoje?',
    hint: 'Se ele hesitar, pergunte: o pastor recebe por pró-labore ou por transferência?',
    options: [
      { value: 'registrados', label: 'Registrados, com encargos em dia' },
      { value: 'prolabore', label: 'Só pró-labore, sem encargos completos' },
      { value: 'direto', label: 'Pagamento direto, sem registro' },
      { value: 'sem', label: 'Não há remuneração hoje' },
      { value: NAO_SEI, label: 'Não sei informar' },
    ],
  },
  {
    id: 'irpf',
    kind: 'choice',
    title: 'O pastor declara no Imposto de Renda o que recebe da igreja?',
    hint: 'Se ele hesitar, pergunte: a igreja entrega ao pastor um informe de rendimentos todo ano?',
    options: [
      { value: 'sim_informe', label: 'Sim, e a igreja entrega informe de rendimentos' },
      { value: 'sem_informe', label: 'Declara, mas a igreja não entrega informe' },
      { value: 'nao_declara', label: 'Não declara' },
      { value: NAO_SEI, label: 'Não sei informar' },
    ],
  },
  {
    id: 'inss',
    kind: 'choice',
    title: 'O pastor contribui para o INSS?',
    hint: 'Se ele hesitar, pergunte: o pastor paga o carnê ou a guia do INSS todo mês, e sobre qual valor?',
    options: [
      { value: 'em_dia', label: 'Sim, em dia' },
      { value: 'parcial', label: 'Com atraso ou sobre valor menor que o recebido' },
      { value: 'nao', label: 'Não contribui' },
      { value: NAO_SEI, label: 'Não sei informar' },
    ],
  },
  {
    id: 'p6',
    kind: 'choice',
    title: 'Quem fecha a contabilidade da igreja hoje?',
    hint: 'Pergunte: quem entrega o fechamento do mês, e o que chega na mão do pastor?',
    options: [
      { value: 'contador_relatorio', label: 'Contador externo, com relatório mensal' },
      { value: 'contador_guia', label: 'Contador externo, mas só entrega guia' },
      { value: 'tesoureiro_apoio', label: 'Tesoureiro voluntário, com apoio do contador' },
      { value: 'tesoureiro_sozinho', label: 'Tesoureiro voluntário, sozinho' },
      { value: 'ninguem', label: 'Ninguém definido ou está atrasado' },
      { value: NAO_SEI, label: 'Não sei informar' },
    ],
  },
  {
    id: 'p7',
    kind: 'choice',
    title: 'A imunidade tributária da igreja já foi revisada?',
    hint: 'Se ele não souber, explique: é a conferência dos requisitos que mantêm a igreja imune.',
    options: [
      { value: 'recente', label: 'Sim, nos últimos 12 meses' },
      { value: 'antiga', label: 'Sim, mas faz mais de 12 meses' },
      { value: 'nunca', label: 'Nunca foi feita' },
      { value: 'nao_sabe_o_que_e', label: 'Não sei o que isso significa' },
    ],
  },
  {
    id: 'p8',
    kind: 'choice',
    title: 'Como funciona a assembleia e o conselho fiscal?',
    hint: 'Pergunte: a última prestação de contas teve ata assinada pelo conselho fiscal?',
    options: [
      { value: 'atuante', label: 'Conselho atuante, com ata de aprovação em dia' },
      { value: 'so_assina', label: 'Conselho existe, mas só assina' },
      { value: 'sem_conselho', label: 'Assembleia acontece, sem conselho formal' },
      { value: 'nada', label: 'Não há assembleia nem conselho' },
      { value: NAO_SEI, label: 'Não sei informar' },
    ],
  },
  {
    id: 'p9',
    kind: 'choice',
    title: 'A igreja já recebeu alguma notificação ou questionamento?',
    hint: 'Vale carta da Receita, mensagem no e-CAC, cobrança da prefeitura ou pergunta difícil em assembleia.',
    options: [
      { value: 'nunca', label: 'Nunca recebeu nada' },
      { value: 'questionamento', label: 'Questionamento de membro ou do conselho sobre as contas' },
      { value: 'intimacao', label: 'Intimação, cobrança ou pendência com a Receita' },
      { value: 'imunidade', label: 'Notificação sobre imunidade' },
      { value: NAO_SEI, label: 'Não sei informar' },
    ],
  },
  {
    id: 'p10',
    kind: 'choice',
    title: 'Qual dessas situações mais preocupa você hoje?',
    hint: 'Peça uma só. Se ele citar duas, pergunte: qual delas tira mais o seu sono hoje?',
    options: [
      { value: 'imunidade', label: 'Imunidade e risco de notificação' },
      { value: 'prestacao', label: 'Prestação de contas na assembleia' },
      { value: 'tesouraria', label: 'Tesouraria sobrecarregada, planilha e retrabalho' },
      { value: 'crescimento', label: 'Crescimento e novas congregações' },
      { value: 'patrimonio', label: 'Patrimônio, imóvel e sucessão do ministério' },
      { value: 'nao_sei', label: 'Não sei dizer' },
    ],
  },
];

// Perguntas que aparecem para estas respostas (IRPF e INSS somem quando não há remuneração).
export function visibleQuestions(answers: Partial<Record<QuestionId, string>>): Question[] {
  return QUESTIONS.filter((q) => !((q.id === 'irpf' || q.id === 'inss') && answers.p5 === 'sem'));
}

export function optionLabel(qid: QuestionId, value: string | undefined): string {
  const q = QUESTIONS.find((x) => x.id === qid);
  if (!q || q.kind !== 'choice' || !value) return '';
  return q.options.find((o) => o.value === value)?.label ?? '';
}
