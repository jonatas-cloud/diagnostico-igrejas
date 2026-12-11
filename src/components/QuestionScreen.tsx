import type { Option, Question } from '../data/questions';
import type { Answers } from '../engine/diagnosis';
import ProgressBar from './ProgressBar';

interface Props {
  question: Question;
  index: number;
  total: number;
  answers: Answers;
  church: string;
  city: string;
  onText: (church: string, city: string) => void;
  onAnswer: (patch: Answers) => void; // grava e avança
  onPatch: (patch: Answers) => void; // grava sem avançar
  onNext: () => void;
  onBack: () => void;
}

const isUnknown = (v: string) => v === 'nao_sei' || v === 'nao_sabe_o_que_e';

function Options({ options, value, onPick }: { options: Option[]; value?: string; onPick: (v: string) => void }) {
  return (
    <div className="options" role="list">
      {options.map((o) => (
        <button
          key={o.value}
          role="listitem"
          className={`option${value === o.value ? ' selected' : ''}${isUnknown(o.value) ? ' unknown' : ''}`}
          aria-pressed={value === o.value}
          onClick={() => onPick(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function QuestionScreen(p: Props) {
  const q = p.question;
  return (
    <>
      <ProgressBar index={p.index} total={p.total} onBack={p.onBack} />
      <main className="screen question">
        <h2>{q.title}</h2>
        <p className="sdr-hint">{q.hint}</p>
        {q.kind === 'choice' && (
          <Options options={q.options} value={p.answers[q.id]} onPick={(v) => p.onAnswer({ [q.id]: v })} />
        )}
        {q.kind === 'double' && (
          <>
            <h3 className="group-label">{q.first.label}</h3>
            <Options
              options={q.first.options}
              value={p.answers[q.id]}
              onPick={(v) => {
                if (q.second.showWhen(v)) p.onPatch({ [q.id]: v });
                else p.onAnswer({ [q.id]: v, [q.second.id]: undefined });
              }}
            />
            {q.second.showWhen(p.answers[q.id]) && (
              <>
                <h3 className="group-label">{q.second.label}</h3>
                <Options
                  options={q.second.options}
                  value={p.answers[q.second.id]}
                  onPick={(v) => p.onAnswer({ [q.second.id]: v })}
                />
              </>
            )}
          </>
        )}
        {q.kind === 'text' && (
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
