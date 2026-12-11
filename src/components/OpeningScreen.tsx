import { BRAND } from '../data/brand';
import { isEmail, Lead, maskWhatsapp } from '../data/lead';

interface Props {
  church: string;
  city: string;
  lead: Lead;
  onChange: (church: string, city: string) => void;
  onLead: (lead: Lead) => void;
  onStart: () => void;
  total: number;
}

export default function OpeningScreen({ church, city, lead, onChange, onLead, onStart, total }: Props) {
  const minutes = Math.ceil((total * 18) / 60);
  const emailInvalid = lead.email.trim() !== '' && !isEmail(lead.email);
  return (
    <>
      <header className="hero">
        <div className="hero-inner">
          <img className="hero-logo" src={BRAND.logoNegativa} alt={BRAND.nome} />
          <h1>Diagnóstico de Imunidade e Prestação de Contas</h1>
          <p className="subtitle">{total} perguntas, {minutes} minutos</p>
        </div>
      </header>
      <main className="screen opening">
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            onStart();
          }}
        >
          <h3 className="form-group-title"><span className="tag">01</span> Igreja</h3>
          <label className="field">
            <span>Nome da igreja <em>(opcional)</em></span>
            <input id="church" value={church} autoComplete="off" placeholder="Ex.: Igreja Evangélica Central"
              onChange={(e) => onChange(e.target.value, city)} />
          </label>
          <label className="field">
            <span>Cidade <em>(opcional)</em></span>
            <input id="city" value={city} autoComplete="off" placeholder="Ex.: Santo Ângelo"
              onChange={(e) => onChange(church, e.target.value)} />
          </label>

          <h3 className="form-group-title"><span className="tag">02</span> Contato</h3>
          <label className="field">
            <span>Nome do contato <em>(opcional)</em></span>
            <input id="lead-name" value={lead.nome} autoComplete="off" placeholder="Ex.: Pr. João Silva"
              onChange={(e) => onLead({ ...lead, nome: e.target.value })} />
          </label>
          <label className="field">
            <span>E-mail <em>(opcional, para enviar o diagnóstico)</em></span>
            <input id="lead-email" type="email" inputMode="email" value={lead.email} autoComplete="off"
              placeholder="nome@igreja.org.br" aria-invalid={emailInvalid}
              onChange={(e) => onLead({ ...lead, email: e.target.value })} />
            {emailInvalid && <small className="field-error">Confira o e-mail. Dá para corrigir depois, na tela do resultado.</small>}
          </label>
          <label className="field">
            <span>WhatsApp <em>(opcional)</em></span>
            <input id="lead-whatsapp" type="tel" inputMode="tel" value={lead.whatsapp} autoComplete="off"
              placeholder="(55) 99999-9999" onChange={(e) => onLead({ ...lead, whatsapp: maskWhatsapp(e.target.value) })} />
          </label>
          <button type="submit" className="btn primary big">Começar</button>
        </form>
        <p className="sdr-hint">Apoio ao SDR: toque nas respostas enquanto conversa. Nenhum campo é obrigatório.</p>
      </main>
    </>
  );
}
