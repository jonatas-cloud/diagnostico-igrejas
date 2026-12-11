// Corpo do diagnóstico. Usado duas vezes: na tela e numa cópia fora da tela, em largura fixa, para o PDF.
import { BRAND } from '../data/brand';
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
  leadName: string;
  email: string;
  whatsapp: string;
  code: string;
}

function contactLine(m: ReportMeta): string {
  const parts = [m.leadName, m.role].filter(Boolean);
  return parts.length ? parts.join(', ') : 'Não informado';
}

export default function Report({ d, meta, forPdf = false }: { d: Diagnosis; meta: ReportMeta; forPdf?: boolean }) {
  return (
    <div className={`report${forPdf ? ' report-pdf' : ''}`}>
      <header className="report-head" data-pdf-block>
        <div className="report-head-top">
          <img src={BRAND.logoNegativa} alt={BRAND.nome} className="report-logo" />
          <span className="report-code">{meta.code}</span>
        </div>
        <div className="report-kicker">Diagnóstico de Imunidade e Prestação de Contas — {BRAND.nome}</div>
        <h2>{meta.church || 'Igreja não informada'}</h2>
        <dl className="meta">
          <div><dt>Cidade</dt><dd>{meta.city || 'Não informada'}</dd></div>
          <div><dt>Data e hora</dt><dd>{meta.dateTime}</dd></div>
          <div><dt>Contato</dt><dd>{contactLine(meta)}</dd></div>
          {meta.email && <div><dt>E-mail</dt><dd>{meta.email}</dd></div>}
          {meta.whatsapp && <div><dt>WhatsApp</dt><dd>{meta.whatsapp}</dd></div>}
        </dl>
      </header>

      <ScoreCard d={d} />
      <RiskMap dims={d.dimensions} />

      <section className="block">
        <h3 className="block-title" data-pdf-block><span className="tag">03</span> O que encontramos</h3>
        {d.findings.map((f, i) => (
          <FindingCard key={f.id} f={f} n={i + 1} />
        ))}
      </section>

      <section className="card" data-pdf-block>
        <h3><span className="tag">04</span> O que a Toledo resolve</h3>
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
        <h3><span className="tag">05</span> Enquadramento</h3>
        <p className="framing">{d.framing.text}</p>
        {d.framing.confirmation && <p className="muted">{d.framing.confirmation}</p>}
      </section>

      <section className="card next-step" data-pdf-block>
        <h3><span className="tag">06</span> Próximo passo recomendado</h3>
        <ol>
          {d.nextSteps.map((t) => (
            <li key={t} className={t.includes('priorizada') ? 'priority' : undefined}>{t}</li>
          ))}
        </ol>
        <p className="contact-line">{BRAND.nome} · {BRAND.telefone} · {BRAND.endereco}</p>
      </section>

      <p className="disclaimer" data-pdf-block>{AVISO_FIXO}</p>
    </div>
  );
}
