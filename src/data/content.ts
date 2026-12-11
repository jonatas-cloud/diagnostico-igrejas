// Biblioteca fixa de textos (seções 6 e 8). Nenhum texto é gerado em tempo de execução.

export const AVISO_FIXO =
  'Este diagnóstico é uma leitura preliminar baseada nas respostas fornecidas na conversa. Não é parecer fiscal, contábil ou jurídico, não confirma conformidade e não garante resultado. A verificação depende de análise documental.';

export type FindingId =
  | 'imunidade_nunca'
  | 'notificacao_ativa'
  | 'prestacao_sem_documento'
  | 'tesouraria_dependente'
  | 'folha_sem_registro'
  | 'multicongregacao'
  | 'congregacoes_sem_cnpj'
  | 'irpf_sem_comprovacao'
  | 'previdencia_em_aberto'
  | 'patrimonio_sucessao'
  | 'crescimento_sem_controle'
  | 'nenhum_risco';

export interface FindingText {
  title: string;
  text: string;
  solution: string;
}

export const FINDINGS: Record<FindingId, FindingText> = {
  imunidade_nunca: {
    title: 'Imunidade nunca revisada',
    text: 'A igreja nunca passou por uma revisão de imunidade. Imunidade não dispensa escrituração nem prestação de contas, e se perde por descumprimento de requisito, não por vontade.',
    solution:
      'Raio-X de Imunidade e Transparência, com verificação documento por documento dos três pilares: finalidade essencial, escrituração em ordem e prestação de contas ao conselho.',
  },
  notificacao_ativa: {
    title: 'Notificação ou pendência ativa',
    text: 'Existe notificação, intimação ou pendência identificada. Intimação, cobrança e discussão de imunidade se respondem de formas diferentes, e a resposta improvisada costuma criar problema maior que o original.',
    solution: 'Revisão de imunidade e defesa em notificação fiscal, com prioridade máxima de agenda.',
  },
  prestacao_sem_documento: {
    title: 'Prestação de contas sem documento',
    text: 'A prestação de contas não tem documento em linguagem de assembleia. É na assembleia, e não na Receita, que a falta de explicação aparece.',
    solution:
      'Relatório de transparência mensal de uma página, escrito em linguagem de assembleia, com ata e respaldo técnico para o conselho fiscal.',
  },
  tesouraria_dependente: {
    title: 'Tesouraria dependente de uma pessoa',
    text: 'A tesouraria depende de uma pessoa e de uma planilha que só ela entende. Troca de tesoureiro significa perda de histórico.',
    solution:
      'Treinamento de tesouraria e conselho fiscal, mais rotina mensal de entrega em quatro semanas, para a tesouraria funcionar sem depender de memória.',
  },
  folha_sem_registro: {
    title: 'Folha pastoral sem registro',
    text: 'A remuneração pastoral não está em ordem. Isso afeta contribuição, comprovação e a própria aposentadoria de quem serve.',
    solution: 'Estruturação da folha pastoral e levantamento de recuperação de contribuições previdenciárias pastorais.',
  },
  multicongregacao: {
    title: 'Multicongregação sem consolidação',
    text: 'Cada congregação nova é um CNPJ novo, com obrigação e prestação de contas próprias. Sem consolidação, o campo inteiro não fecha em um número só.',
    solution:
      'Estratégico Multicongregação, com demonstrativo consolidado por congregação, mapa de repasses e fluxo de caixa de 60 dias.',
  },
  congregacoes_sem_cnpj: {
    title: 'Congregações sem CNPJ',
    text: 'Há congregações funcionando sem CNPJ próprio ou de filial. Conta bancária, contratos e prestação de contas dessas unidades ficam sem respaldo formal e misturados aos da sede.',
    solution:
      'Abertura e regularização de congregação, com CNPJ próprio ou de filial e cada nova unidade entrando na fatura no mês seguinte, nunca como cortesia.',
  },
  irpf_sem_comprovacao: {
    title: 'IRPF do pastor sem comprovação',
    text: 'O que o pastor recebe da igreja não tem comprovação formal para o Imposto de Renda. Sem informe de rendimentos, o pastor fica exposto na própria declaração e a igreja fica sem prova do que pagou.',
    solution:
      'Estruturação da folha pastoral, com informe de rendimentos anual e orientação sobre a declaração do pastor.',
  },
  previdencia_em_aberto: {
    title: 'Previdência do pastor em aberto',
    text: 'A contribuição do pastor ao INSS não está em dia ou é feita sobre valor menor que o recebido. Isso afeta a aposentadoria e os benefícios de quem serve, e a regularização fica mais cara com o tempo.',
    solution: 'Levantamento e regularização das contribuições previdenciárias pastorais, com recuperação do que for possível.',
  },
  patrimonio_sucessao: {
    title: 'Patrimônio e sucessão em aberto',
    text: 'Existe preocupação com patrimônio ou sucessão. Imóvel em nome de terceiro e ausência de inventário documental costumam aparecer só no pior momento.',
    solution: 'Regularização de imóveis e escrituras, e planejamento sucessório e patrimonial do ministério.',
  },
  crescimento_sem_controle: {
    title: 'Crescimento sem estrutura de controle',
    text: 'A igreja quer crescer em congregações antes de ter estrutura de controle acompanhando o crescimento.',
    solution:
      'Abertura e regularização de nova congregação, com cada nova unidade entrando na fatura no mês seguinte, nunca como cortesia.',
  },
  nenhum_risco: {
    title: 'Nenhum risco crítico identificado',
    text: 'Nenhum risco crítico identificado nas respostas. O próximo passo é confirmar os requisitos da imunidade no Raio-X, porque ausência de notificação não comprova conformidade.',
    solution:
      'Raio-X de Imunidade e Transparência, com verificação documento por documento dos três pilares: finalidade essencial, escrituração em ordem e prestação de contas ao conselho.',
  },
};

export const RAIO_X = {
  name: 'Raio-X de Imunidade e Transparência',
  pitch: '45 minutos, documento por documento, com o resultado entregue por escrito',
};

// Painel "Ver condições comerciais": só o Raio-X. Preço de pacote recorrente nunca aparece no app.
export const CONDICOES_RAIO_X = [
  'Investimento no Raio-X de Imunidade e Transparência: R$ 590, projeto pontual.',
  'Em caso de contratação de um plano recorrente, o valor do Raio-X é abatido do setup.',
  'Agenda limitada a quatro Raio-X por mês.',
];
