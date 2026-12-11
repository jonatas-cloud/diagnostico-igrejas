import type { Question } from '../data/questions';
import ProgressBar from './ProgressBar';

interface Props {
  question: Question;
  index: number;
  total: number;
  value?: string;
  church: string;
  city: string;
  onText: (church: string, city: string) => void;
  onAnswer: (value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function QuestionScreen(p: Props) {
  const q = p.question;
  return (
    <>
      <ProgressBar index={p.index} total={p.total} onBack={p.onBack} />
      <main className="screen question">
        <h2>{q.title}</h2>
        <p className="sdr-hint">{q.hint}</p>
        {q.kind === 'choice' ? (
          <div className="options" role="list">
            {q.options.map((o) => (
              <button
                key={o.value}
                role="listitem"
                className={`option${p.value === o.value ? ' selected' : ''}${o.value === 'nao_sei' || o.value === 'nao_sabe_o_que_e' ? ' unknown' : ''}`}
                aria-pressed={p.value === o.value}
                onClick={() => p.onAnswer(o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        ) : (
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              p.onNext();
            }}
          >
            <label className="field">
              <span>Nome da igreja <em>(opcional)</em></span>
              <input id="q-church" value={p.church} autoComplete="off" onChange={(e) => p.onText(e.target.value, p.city)} />
            </label>
            <label className="field">
              <span>Cidade <em>(opcional)</em></span>
              <input id="q-city" value={p.city} autoComplete="off" onChange={(e) => p.onText(p.church, e.target.value)} />
            </label>
            <button type="submit" className="btn primary big">Continuar</button>
            <button type="button" className="option unknown" onClick={p.onNext}>Não sei informar</button>
          </form>
        )}
      </main>
    </>
  );
}
