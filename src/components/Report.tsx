// Corpo do diagnóstico. Usado duas vezes: na tela e numa cópia fora da tela, em largura fixa, para o PDF.
import { AVISO_FIXO } from '../data/content';
import type { Diagnosis } from '../engine/diagnosis';
import FindingCard from './FindingCard';
import ScoreCard from './ScoreCard';
import RiskMap from './RiskMap';

export interface ReportMeta {
  church: string;
  city: string;
  dateTime: string;
  role: string;
}

export default function Report({ d, meta, forPdf = false }: { d: Diagnosis; meta: ReportMeta; forPdf?: boolean }) {
  return (
    <div className={`report${forPdf ? ' report-pdf' : ''}`}>
      <header className="report-head" data-pdf-block>
        <div className="report-kicker">Diagnóstico de Imunidade e Prestação de Contas — Toledo Soluções Contábeis</div>
        <h2>{meta.church || 'Igreja não informada'}</h2>
        <dl className="meta">
          <div><dt>Cidade</dt><dd>{meta.city || 'Não informada'}</dd></div>
          <div><dt>Data e hora</dt><dd>{meta.dateTime}</dd></div>
          <div><dt>Contato</dt><dd>{meta.role || 'Não informado'}</dd></div>
        </dl>
      </header>

      <ScoreCard d={d} />
      <RiskMap dims={d.dimensions} />

      <section className="block">
        <h3 className="block-title" data-pdf-block>O que encontramos</h3>
        {d.findings.map((f, i) => (
          <FindingCard key={f.id} f={f} n={i + 1} />
        ))}
      </section>

      <section className="card" data-pdf-block>
        <h3>O que a Toledo resolve</h3>
        <ul className="solutions">
          {d.findings.map((f, i) => (
            <li key={f.id}>
              <span className="sol-num">{i + 1}</span>
              <div>
                <strong>{f.title}</strong>
                <p>{f.solution}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card" data-pdf-block>
        <h3>Enquadramento</h3>
        <p className="framing">{d.framing.text}</p>
        {d.framing.confirmation && <p className="muted">{d.framing.confirmation}</p>}
      </section>

      <section className="card next-step" data-pdf-block>
        <h3>Próximo passo recomendado</h3>
        <ol>
          {d.nextSteps.map((t) => (
            <li key={t} className={t.includes('priorizada') ? 'priority' : undefined}>{t}</li>
          ))}
        </ol>
      </section>

      <p className="disclaimer" data-pdf-block>{AVISO_FIXO}</p>
    </div>
  );
}
