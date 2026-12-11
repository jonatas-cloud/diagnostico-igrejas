import { useState } from 'react';
import { isEmail } from '../data/lead';
import type { SendOutcome } from '../email/sendDiagnosis';

interface Props {
  email: string;
  onEmail: (v: string) => void;
  onSend: () => Promise<SendOutcome>;
  onClose: () => void;
}

export default function EmailPanel({ email, onEmail, onSend, onClose }: Props) {
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<SendOutcome | null>(null);
  const [copied, setCopied] = useState(false);
  const valid = isEmail(email);

  async function send() {
    setBusy(true);
    setOut(null);
    setOut(await onSend());
    setBusy(false);
  }

  return (
    <div className="card email-panel" role="region" aria-label="Enviar diagnóstico por e-mail">
      <div className="email-head">
        <h3>Enviar por e-mail</h3>
        <button className="btn link" onClick={onClose}>Fechar</button>
      </div>
      <label className="field">
        <span>E-mail do contato</span>
        <input id="send-email" type="email" inputMode="email" value={email} placeholder="nome@igreja.org.br"
          aria-invalid={email !== '' && !valid} onChange={(e) => onEmail(e.target.value)} />
      </label>
      <button className="btn primary" disabled={!valid || busy} onClick={send}>
        {busy ? 'Preparando...' : 'Enviar diagnóstico'}
      </button>
      {out && (
        <div className={`export-status ${out.kind === 'error' ? 'error' : 'ok'}`} role="status">
          {out.message}
          {out.kind === 'manual' && (
            <div className="row wrap">
              <a className="btn secondary small" href={out.mailto}>Abrir e-mail pronto</a>
              <button className="btn secondary small" onClick={async () => {
                try { await navigator.clipboard.writeText(out.body); setCopied(true); } catch { setCopied(false); }
              }}>{copied ? 'Texto copiado' : 'Copiar texto do e-mail'}</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
