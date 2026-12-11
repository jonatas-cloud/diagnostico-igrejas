import { describe, it, expect } from 'vitest';
import { diagnose, computeFraming, bandFor, Answers } from './diagnosis';
import { FINDINGS } from '../data/content';

const worst: Answers = {
  p1: 'pastor', p3: '30a150', p4: '6mais', p5: 'direto', p6: 'tesoureiro_sozinho',
  p7: 'nunca', p8: 'nada', p9: 'imunidade', p10: 'imunidade',
};
const best: Answers = {
  p1: 'pastor', p3: '8a30', p4: '1', p5: 'registrados', p6: 'contador_relatorio',
  p7: 'recente', p8: 'atuante', p9: 'nunca', p10: 'tesouraria',
};

describe('pontuação', () => {
  it('pior caso soma 100 e é Crítico', () => {
    const d = diagnose(worst);
    expect(d.score).toBe(100);
    expect(d.band.label).toBe('Crítico');
    expect(d.dimensions.map((x) => x.value)).toEqual([35, 30, 25, 10]);
  });
  it('melhor caso só pontua urgência', () => {
    const d = diagnose(best);
    expect(d.score).toBe(6);
    expect(d.band.label).toBe('Baixo');
    expect(d.reading).toBe('Criticidade Baixo: 6 de 100. O fator que mais pesou foi Urgência percebida.');
  });
  it('tudo "não sei" não trava e pontua os valores de não sei', () => {
    const d = diagnose({ p1: 'nao_sei', p3: 'nao_sei', p4: 'nao_sei', p5: 'nao_sei', p6: 'nao_sei', p7: 'nao_sabe_o_que_e', p8: 'nao_sei', p9: 'nao_sei', p10: 'nao_sei' });
    // A 18+8, B 12+8, C 8+10, D 5 = 69
    expect(d.score).toBe(69);
    expect(d.band.label).toBe('Alto');
    expect(d.framing.code).toBe('PENDENTE');
  });
  it('respostas vazias não quebram o motor', () => {
    const d = diagnose({});
    expect(d.score).toBeGreaterThanOrEqual(0);
    expect(d.findings.length).toBeGreaterThan(0);
  });
  it('frase de leitura cita as duas maiores dimensões', () => {
    const d = diagnose({ ...best, p7: 'nunca', p8: 'so_assina' });
    expect(d.reading).toContain('Imunidade e risco fiscal e Prestação de contas e governança');
  });
  it('faixas', () => {
    expect([0, 24, 25, 44, 45, 64, 65, 84, 85, 100].map((s) => bandFor(s).label)).toEqual([
      'Baixo', 'Baixo', 'Moderado', 'Moderado', 'Elevado', 'Elevado', 'Alto', 'Alto', 'Crítico', 'Crítico',
    ]);
  });
});

describe('enquadramento', () => {
  it('até 8 mil sem remuneração = fora do perfil', () => {
    expect(computeFraming({ p3: 'ate8', p5: 'sem' }).code).toBe('FORA');
  });
  it('até 8 mil com folha = ressalva', () => {
    expect(computeFraming({ p3: 'ate8', p5: 'registrados', p4: '6mais' }).code).toBe('RESSALVA');
  });
  it('perfis por arrecadação', () => {
    expect(computeFraming({ p3: '8a30', p4: '1' }).code).toBe('A');
    expect(computeFraming({ p3: '30a150', p4: '2a5' }).code).toBe('B');
    expect(computeFraming({ p3: 'acima150' }).code).toBe('C');
  });
  it('P4 eleva o perfil e gera observação de confirmação', () => {
    const f = computeFraming({ p3: '8a30', p4: '2a5' });
    expect(f.code).toBe('B');
    expect(f.confirmation).toContain('Perfil A');
  });
  it('arrecadação desconhecida = pendente', () => {
    expect(computeFraming({ p3: 'nao_sei', p4: '1' }).code).toBe('PENDENTE');
  });
});

describe('achados', () => {
  it('ordena por pontos e limita a 5', () => {
    const d = diagnose({ ...worst, p10: 'patrimonio' });
    expect(d.findings.length).toBe(5);
    expect(d.findings[0].id).toBe('imunidade_nunca'); // 18
    expect(d.findings.map((f) => f.points)).toEqual([...d.findings.map((f) => f.points)].sort((a, b) => b - a));
  });
  it('sem condição verdadeira = achado único padrão', () => {
    const d = diagnose(best);
    expect(d.findings).toHaveLength(1);
    expect(d.findings[0].text).toBe(FINDINGS.nenhum_risco.text);
  });
  it('próximo passo sempre começa pelo Raio-X e prioriza notificação', () => {
    const d = diagnose(worst);
    expect(d.nextSteps[0]).toContain('45 minutos, documento por documento, com o resultado entregue por escrito');
    expect(d.nextSteps.join(' ')).toContain('priorizada');
    expect(d.nextSteps.join(' ')).toContain('Premium Governança e Expansão');
  });
  it('nenhum texto promete garantia ou imposto zero', () => {
    const all = JSON.stringify([diagnose(worst), diagnose(best), FINDINGS]).toLowerCase();
    for (const bad of ['imunidade garantida', 'imposto zero', 'risco eliminado', 'garantimos']) {
      expect(all).not.toContain(bad);
    }
  });
});
