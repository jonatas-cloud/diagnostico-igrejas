import { useRef, useState } from 'react';
import { CONDICOES_RAIO_X } from '../data/content';
import type { Lead } from '../data/lead';
import { optionLabel } from '../data/questions';
import type { Answers, Diagnosis } from '../engine/diagnosis';
import { sendDiagnosis } from '../email/sendDiagnosis';
import { exportPdf, formatDateTime, printFallback } from '../pdf/exportPdf';
import EmailPanel from './EmailPanel';
import Report, { ReportMeta } from './Report';

interface Props {
  diagnosis: Diagnosis;
  answers: Answers;
  church: string;
  city: string;
  lead: Lead;
  code: string;
  finishedAt: Date;
  onLead: (lead: Lead) => void;
  onReview: () => void;
  onRestart: () => void;
}

type Status = { kind: 'idle' | 'busy' | 'ok' | 'error'; msg?: string };

export default function ResultScreen(p: Props) {
  const { diagnosis, answers, church, city, lead, code, finishedAt } = p;
  const [showCommercial, setShowCommercial] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [confirmRestart, setConfirmRestart] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  const role = answers.p1 === 'nao_sei' ? '' : optionLabel('p1', answers.p1).replace(/\s*\(.*\)$/, '');
  const meta: ReportMeta = {
    church: church.trim(),
    city: city.trim(),
    dateTime: formatDateTime(finishedAt),
    role,
    leadName: lead.nome.trim(),
    email: lead.email.trim(),
    whatsapp: lead.whatsapp.trim(),
    code,
  };

  async function onExport() {
    if (!pdfRef.current) return;
    setStatus({ kind: 'busy', msg: 'Gerando PDF...' });
    const r = await exportPdf(pdfRef.current, { church: meta.church, city: meta.city, date: finishedAt, code });
    setStatus({ kind: r.ok ? 'ok' : 'error', msg: r.message });
  }

  return (
    <>
      <main className="screen result">
        <Report d={diagnosis} meta={meta} />

        <div className="secondary-actions no-print">
          <button className="btn secondary" onClick={() => setShowCommercial((v) => !v)} aria-expanded={showCommercial}>
            {showCommercial ? 'Ocultar condições comerciais' : 'Ver condições comerciais'}
          </button>
          {showCommercial && (
            <div className="card commercial" role="region" aria-label="Condições comerciais">
              <h3>Condições comerciais do Raio-X</h3>
              <ul>
                {CONDICOES_RAIO_X.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <p className="muted">Uso do SDR. Este painel não entra no PDF nem no e-mail.</p>
            </div>
          )}
          <div className="row">
            <button className="btn ghost" onClick={p.onReview}>Revisar respostas</button>
            {confirmRestart ? (
              <button className="btn ghost danger" onClick={p.onRestart}>Confirmar nova sessão</button>
            ) : (
              <button className="btn ghost" onClick={() => setConfirmRestart(true)}>Nova sessão</button>
            )}
          </div>
        </div>
      </main>

      <div className="export-bar no-print">
        {showEmail && (
          <EmailPanel
            email={lead.email}
            onEmail={(email) => p.onLead({ ...lead, email })}
            onClose={() => setShowEmail(false)}
            onSend={() =>
              sendDiagnosis(pdfRef.current!, {
                to: lead.email, leadName: meta.leadName, role, whatsapp: meta.whatsapp,
                church: meta.church, city: meta.city, code, date: finishedAt, diagnosis,
              })
            }
          />
        )}
        {status.msg && !showEmail && (
          <div className={`export-status ${status.kind}`} role="status">
            {status.msg}
            {(status.kind === 'error' || status.kind === 'ok') && (
              <button className="btn secondary small" onClick={() => {
                if (!printFallback()) setStatus({ kind: 'error', msg: 'A impressão também não está disponível aqui. Abra o app em uma aba do navegador para salvar o PDF.' });
              }}>
                Imprimir ou salvar como PDF
              </button>
            )}
          </div>
        )}
        <div className="export-actions">
          <button className="btn primary big" onClick={onExport} disabled={status.kind === 'busy'}>
            {status.kind === 'busy' ? 'Gerando PDF...' : 'Exportar diagnóstico em PDF'}
          </button>
          <button className="btn outline big" onClick={() => setShowEmail((v) => !v)} aria-expanded={showEmail}>
            Enviar por e-mail
          </button>
        </div>
      </div>

      {/* Cópia em largura fixa usada só para gerar o PDF. */}
      <div className="pdf-stage no-print" aria-hidden="true">
        <div ref={pdfRef}>
          <Report d={diagnosis} meta={meta} forPdf />
        </div>
      </div>
    </>
  );
}
